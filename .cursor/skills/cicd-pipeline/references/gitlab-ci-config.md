# GitLab CI 配置详解

## 文件：`.gitlab-ci.yml`

### 全局配置

#### 阶段定义

```yaml
stages:
  - install
  - test
  - build
  - report
```

#### 变量

```yaml
variables:
  NODE_VERSION: "20"
```

#### 缓存策略

```yaml
cache:
  key: ${CI_COMMIT_REF_SLUG}  # 按分支缓存
  paths:
    - node_modules/
    - .npm/
```

**说明**：
- 按分支分别缓存，避免不同分支依赖冲突
- 缓存 `node_modules` 和 npm 缓存目录
- 提升构建速度

---

## 阶段 1: install

```yaml
install:
  stage: install
  image: node:${NODE_VERSION}
  script:
    - npm ci --cache .npm --prefer-offline
  artifacts:
    paths:
      - node_modules/
    expire_in: 1 hour
  only:
    - master
    - develop
    - feature/*
```

**关键点**：
- 使用 `npm ci` 而不是 `npm install`（更快、更可靠）
- 缓存到 `.npm` 目录
- `node_modules` 作为 artifact 传递给后续阶段
- 产物 1 小时后过期

---

## 阶段 2: test

```yaml
test:
  stage: test
  image: node:${NODE_VERSION}
  dependencies:
    - install
  script:
    - npm run test
  coverage: '/All files[^|]*\|[^|]*\s+([\d\.]+)/'
  artifacts:
    when: always
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml
    paths:
      - coverage/
    expire_in: 7 days
  only:
    - master
    - develop
    - feature/*
```

**关键点**：
- `dependencies: install` 使用上一阶段的 node_modules
- `coverage` 正则提取覆盖率百分比显示在 GitLab UI
- `when: always` 即使测试失败也保存报告
- Cobertura 格式报告供 GitLab 解析
- 覆盖率报告保存 7 天

---

## 阶段 3: build

```yaml
build:
  stage: build
  image: node:${NODE_VERSION}
  dependencies:
    - install
  script:
    - npm run build
    - echo "✅ Build completed! Download dist/ from artifacts"
    - echo "📦 Files in dist/:"
    - ls -lh dist/
  artifacts:
    name: "frontend-build-${CI_COMMIT_SHORT_SHA}"
    paths:
      - dist/
    expire_in: 30 days
  only:
    - master
    - develop
    - feature/*
```

**关键点**：
- 构建产物命名包含 commit SHA，方便识别
- 保存 30 天，便于回溯和下载
- 输出 dist/ 文件列表，便于日志查看

---

## 阶段 4: report

```yaml
report:
  stage: report
  image: node:${NODE_VERSION}
  dependencies:
    - test
    - build
  script:
    - node scripts/generate-report.js
  artifacts:
    name: "report-${CI_COMMIT_SHORT_SHA}"
    paths:
      - reports/
    expire_in: 30 days
  only:
    - develop
    - master
```

**关键点**：
- 依赖 test 和 build 阶段的产物
- 运行脚本生成 Markdown 报告
- 报告保存 30 天

---

## 分支策略

| 分支 | 触发条件 | 执行阶段 |
|------|---------|---------|
| `feature/*` | 推送 | install → test → build → report |
| `develop` | 推送 | install → test → build → report |
| `master` | 推送 | install → test → build → report |

**部署触发**：
- 当前配置不包含自动部署
- 手动从 Artifacts 下载 dist/

---

## 环境变量（未使用）

如果未来需要自动部署，需配置：
- `SSH_PRIVATE_KEY` - SSH 私钥
- `DEPLOY_SERVER` - 服务器地址
- `DEPLOY_USER` - SSH 用户名

---

## 优化建议

### 1. 并行执行

test 和 build 阶段都依赖 install，可以并行运行。

### 2. 条件执行

只在文件变更时运行相应阶段：

```yaml
test:
  only:
    changes:
      - src/**/*
      - "*.config.ts"
```

### 3. 失败通知

集成钉钉/企业微信通知：

```yaml
notify:failure:
  stage: .post
  script:
    - curl -X POST $WEBHOOK_URL -d "Pipeline failed"
  when: on_failure
```
