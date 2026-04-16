# CI/CD 常见问题排查

## 问题 1: npm ci 失败

### 症状

```
npm ERR! cipm can only install packages when your package.json and package-lock.json are in sync
```

### 原因

`package-lock.json` 与 `package.json` 不一致

### 解决方案

```bash
# 本地重新生成 lock 文件
rm package-lock.json
npm install
git add package-lock.json
git commit -m "fix: update package-lock.json"
git push
```

---

## 问题 2: 测试阶段失败 - 找不到模块

### 症状

```
Error: Cannot find module '@testing-library/react'
```

### 原因

依赖未正确传递到 test 阶段

### 解决方案

检查 `.gitlab-ci.yml`：

```yaml
install:
  artifacts:
    paths:
      - node_modules/  # 确保这行存在

test:
  dependencies:
    - install  # 确保这行存在
```

---

## 问题 3: 构建产物路径 404

### 症状

部署后访问应用显示 404

### 原因

Vite base 路径与 Nginx location 不匹配

### 解决方案

1. 检查 `vite.config.ts`：
```typescript
export default defineConfig({
  base: '/web/algorithm_platform/',  // 确保路径正确
})
```

2. 检查 `nginx.conf`：
```nginx
location /web/algorithm_platform/ {  # 确保路径一致
    alias /usr/share/nginx/html/web/algorithm_platform/;
}
```

3. 确保两者完全一致（包括末尾的 `/`）

---

## 问题 4: Docker 构建失败 - context 过大

### 症状

```
Sending build context to Docker daemon  1.2GB
Step 1/10 : FROM node:20-alpine
```

构建卡在 context 上传阶段

### 原因

未正确配置 `.dockerignore`，包含了 `node_modules`、`dist` 等大目录

### 解决方案

检查 `.dockerignore` 包含：

```
node_modules
dist
coverage
.git
*.log
```

---

## 问题 5: CI 运行缓慢

### 症状

每次 install 阶段耗时 5 分钟以上

### 原因

缓存未生效

### 解决方案

1. 检查 cache 配置：
```yaml
cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - node_modules/
    - .npm/
```

2. 清除 GitLab CI 缓存：
   - 进入项目 → CI/CD → Pipelines
   - 点击 "Clear runner caches"

3. 使用 `npm ci --prefer-offline`：
```yaml
script:
  - npm ci --cache .npm --prefer-offline
```

---

## 问题 6: 报告生成失败

### 症状

```
Error: Cannot find module './coverage/coverage-summary.json'
```

### 原因

测试阶段未生成覆盖率报告

### 解决方案

检查 `vitest.config.ts` 包含：

```typescript
coverage: {
  provider: 'v8',
  reporter: ['text', 'json-summary', 'cobertura'],
}
```

确保 `json-summary` reporter 存在。

---

## 调试技巧

### 1. 本地测试 CI 配置

使用 GitLab Runner 本地测试：

```bash
# 安装 Runner
brew install gitlab-runner

# 测试指定阶段
gitlab-runner exec docker install
gitlab-runner exec docker test
```

### 2. 查看 CI 日志

在 GitLab Pipelines 页面：
- 点击失败的阶段
- 查看完整日志
- 搜索 "Error" 或 "Failed" 关键词

### 3. 查看 Artifacts

每个阶段的产物可以下载查看：
- 点击阶段右侧的下载按钮
- 解压查看文件内容

### 4. 手动重试

如果是临时网络问题：
- 点击流水线右上角 "Retry" 按钮
- 重新运行失败的阶段
