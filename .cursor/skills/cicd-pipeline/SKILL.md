---
name: cicd-pipeline
description: CI/CD pipeline configuration and deployment guide for Algorithm Platform frontend. Use when setting up GitLab CI, Docker deployment, or troubleshooting pipeline issues.
---

# Skill: CI/CD 流水线

## 核心目标

自动化测试、构建和部署流程，确保代码质量，快速交付到测试/生产环境。

## 触发时机

- 配置 GitLab CI 流水线
- 排查 CI/CD 构建失败
- Docker 容器化部署
- 查看流水线执行状态

---

## 流水线架构

### 4 个阶段（当前配置）

```
install → test → build → report
```

1. **install** - 安装依赖（npm ci）
2. **test** - 运行测试 + 覆盖率
3. **build** - 构建生产包（dist/）
4. **report** - 生成开发报告

**部署方式**：手动从 GitLab 下载 `dist/` 上传到服务器

---

## 使用方式

### 场景 1: 提交代码触发 CI

```bash
git add .
git commit -m "feat: new feature"
git push origin develop
```

GitLab CI 自动运行：install → test → build → report

在 GitLab 项目页面查看流水线状态。

### 场景 2: 下载构建产物

1. 进入 GitLab 项目 → CI/CD → Pipelines
2. 点击对应流水线
3. 点击 build 阶段右侧 **Download artifacts**
4. 解压 `dist/`，上传到服务器

### 场景 3: 本地 Docker 测试

```bash
# 构建镜像
docker build -t algo-platform:local .

# 运行容器
docker run -d -p 8080:80 algo-platform:local

# 访问应用
open http://localhost:8080/web/algorithm_platform/
```

---

## 配置文件说明

### GitLab CI 配置

**文件**：`.gitlab-ci.yml`

**关键配置**：
- 缓存 `node_modules` 提升速度
- test 阶段生成 cobertura 覆盖率报告
- build 产物保存 30 天
- report 阶段运行 `scripts/generate-report.js`

详细配置说明见：`references/gitlab-ci-config.md`

### Docker 配置

**文件**：`Dockerfile` + `nginx.conf`

**两阶段构建**：
- Stage 1: Node.js 构建（npm ci + build）
- Stage 2: Nginx 运行（只含静态文件）

**优势**：最终镜像小、安全

详细说明见：`references/docker-guide.md`

---

## 常见问题

遇到问题时，参考：`references/troubleshooting.md`

包含：
- npm ci 失败
- 测试阶段失败
- 构建路径错误
- SSH 连接拒绝
- Nginx 重载失败

---

## Agent 使用指南

### 何时使用本 Skill

1. **用户问及 CI/CD** - 解释流水线配置
2. **流水线构建失败** - 读取 troubleshooting.md 提供解决方案
3. **Docker 部署** - 引导使用 Docker 本地测试
4. **配置修改** - 参考 gitlab-ci-config.md 修改配置

### 典型对话

**用户**："流水线 test 阶段失败了"

**Agent 应该**：
1. 读取本 Skill
2. 读取 `references/troubleshooting.md`
3. 根据错误信息匹配问题
4. 提供解决方案
5. 如需修改配置，直接修改文件

---

## 相关文件

| 文件 | 说明 |
|------|------|
| `.gitlab-ci.yml` | GitLab CI 配置 |
| `Dockerfile` | Docker 镜像构建 |
| `nginx.conf` | Nginx 配置 |
| `scripts/generate-report.js` | CI 报告生成脚本 |
