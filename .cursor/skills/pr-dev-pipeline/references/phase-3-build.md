# Phase 3: 构建提交

## 目标

提交代码并推送到 GitLab。

---

## Step 3.1: 构建验证

### 运行构建

```bash
npm run build
```

### 检查输出

- ✅ 构建成功 → 继续
- ❌ 构建失败 → 修复后重新构建

**常见构建错误**：
- TypeScript 类型错误
- 路径错误
- 环境变量缺失

---

## Step 3.2: Linter 检查

运行 linter：

```bash
npm run lint
```

**如有错误**：
- 修复所有新引入的 linter 错误
- 预存在的错误可以忽略

---

## Step 3.3: 规范化提交（自动化）

### 提交信息生成规则

**自动从 `ITERATION.md` 提取**：
1. **版本号**：从 `ITERATION.md` 第一行提取（如 `P.26.12.01`）
2. **PR 编号**：从 `ITERATION.md` 第二行提取（如 `orchestration_pipeline`）
3. **Feature ID**：从本次变更的主要功能特性提取（如 `live-stream`）

### 提交信息格式

```
P.<版本号>/<类型> [PR: <pr-id>] [Feature: <feature-id>]: <描述>
```

**示例**：
```
P.26.12.01/feat [PR: orchestration_pipeline] [Feature: live-stream]: 实现 HTTP-FLV 直播播放组件
```

### 提交步骤

**Step 1: 读取 ITERATION.md 提取版本信息**

```bash
head -n 10 .cursor/ITERATION.md
```

从输出中提取：
- 行 3: `**版本号**: P.26.12.01` → 提取 `P.26.12.01`
- 行 4: `**PR 编号**: orchestration_pipeline` → 提取 `orchestration_pipeline`

**Step 2: 确定提交类型和描述**

根据变更内容选择：
- `feat` - 新功能（最常用）
- `fix` - 修复问题
- `test` - 测试相关（Phase 2 生成的测试）
- `refactor` - 代码重构
- `docs` - 文档变更
- `style` - 代码格式
- `chore` - 构建/工具变更

**Step 3: 执行 Git 提交**

```bash
git add .
git commit -m "P.26.12.01/feat [PR: orchestration_pipeline] [Feature: live-stream]: 实现 HTTP-FLV 直播播放组件"
```

### Agent 自动化逻辑

```typescript
// 伪代码
const version = extractFromFile('.cursor/ITERATION.md', '**版本号**: (.+)')  // P.26.12.01
const prId = extractFromFile('.cursor/ITERATION.md', '**PR 编号**: (.+)')     // orchestration_pipeline
const featureId = determineFeatureFromChanges()                                // live-stream
const commitType = 'feat'  // 根据变更类型判断
const description = '实现 HTTP-FLV 直播播放组件'  // 根据变更内容生成

const message = `${version}/${commitType} [PR: ${prId}] [Feature: ${featureId}]: ${description}`
// 执行: git commit -m "${message}"
```

### 注意事项

- ⚠️ **不再使用 `npm run commit` 命令**（需要交互，不适合 AI 自动化）
- ✅ 直接使用 `git commit -m` 命令
- ✅ 提交信息自动遵循项目规范
- ✅ 版本号和 PR 编号从 `ITERATION.md` 自动读取

---

## Step 3.4: 推送代码

### 推送命令

```bash
git push origin {分支名}
```

**分支策略**：
- `develop` - 开发分支
- `feature/*` - 功能分支
- `master` - 生产分支（需 merge request）

---

## Step 3.5: 查看 CI 状态

### GitLab Pipelines

1. 打开 GitLab 项目页面
2. 进入 CI/CD → Pipelines
3. 查看最新流水线状态

### CI 阶段

```
install → test → build → report
```

**report 阶段**：自动生成开发报告，包含：
- 版本号和 PR 编号
- 测试结果和覆盖率
- 变更文件列表
- Git commit 信息

---

## Step 3.6: 下载构建产物（可选）

### 下载 dist/

1. 进入 GitLab Pipelines 页面
2. 点击对应流水线
3. 点击 build 阶段右侧 **Download artifacts**
4. 解压 `dist/`

**用途**：
- 手动部署到测试服务器
- 验证构建产物

---

## Git 提交规范详解

### 版本号规则

**格式**：`P.YY.WW.NN`

- `P`：固定前缀字母
- `YY`：年份后两位
- `WW`：年内第几周（两位）
- `NN`：本周内序号（从 `01` 递增）

**示例**：
- `P.26.12.01` - 2026年第12周第1次提交
- `P.26.12.02` - 2026年第12周第2次提交

**来源**：从 `.cursor/ITERATION.md` 第 3 行自动提取

### PR 编号规则

**格式**：小写字母和下划线，描述 PR 主题

**示例**：
- `orchestration_pipeline` - 编排流程优化
- `live_stream_feature` - 直播流功能

**来源**：从 `.cursor/ITERATION.md` 第 4 行自动提取

### Feature ID 规则

**格式**：kebab-case，描述本次提交的主要功能

**示例**：
- `live-stream` - 直播流播放
- `node-config` - 节点配置
- `model-management` - 模型管理

**来源**：根据变更文件自动判断（优先从 Feature 表格提取）

### 提交类型

| 类型 | 说明 | 完整示例 |
|------|------|---------|
| `feat` | 新功能 | `P.26.12.01/feat [PR: orchestration_pipeline] [Feature: live-stream]: 实现 HTTP-FLV 直播播放组件` |
| `fix` | 修复问题 | `P.26.12.01/fix [PR: orchestration_pipeline] [Feature: point-mgmt]: 修复点位状态更新错误` |
| `test` | 测试相关 | `P.26.12.01/test [PR: orchestration_pipeline] [Feature: live-stream]: 添加 VideoPlayer 单元测试` |
| `refactor` | 代码重构 | `P.26.12.01/refactor [PR: orchestration_pipeline] [Feature: flow-save]: 重构流程保存逻辑` |
| `docs` | 文档变更 | `P.26.12.01/docs [PR: orchestration_pipeline] [Feature: all]: 更新模块 AGENTS.md` |
| `style` | 代码格式 | `P.26.12.01/style [PR: orchestration_pipeline] [Feature: ui]: 调整组件缩进和格式` |
| `chore` | 构建/工具变更 | `P.26.12.01/chore [PR: orchestration_pipeline] [Feature: deps]: 更新 mpegts.js 依赖版本` |

---

## 常见问题

### 问题 1: 构建失败 - TypeScript 错误

**症状**：
```
error TS2339: Property 'xxx' does not exist on type 'YYY'
```

**解决**：
1. 检查类型定义
2. 修复类型错误
3. 重新构建

### 问题 2: 推送失败 - 分支保护

**症状**：
```
! [remote rejected] master -> master (protected branch hook declined)
```

**解决**：
- 不要直接推送到 `master`
- 推送到 `develop` 或创建 merge request

### 问题 3: CI 测试失败

**症状**：流水线在 test 阶段失败

**排查**：
1. 查看 CI 日志
2. 本地运行 `npm run test` 验证
3. 修复后重新推送

---

## 输出确认

完成 Phase 3 后，确认：

- [ ] 代码已提交到 Git
- [ ] 代码已推送到远程分支
- [ ] GitLab CI 流水线启动
- [ ] 流水线执行成功（或正在执行）

**提示用户**：
- PR 开发流程完成
- CI 将自动生成报告，可在 GitLab Pipelines 下载
- 如需部署，手动下载 `dist/` artifacts

---

## CI 报告示例

报告文件：`reports/development-report.md`

```markdown
# 开发报告

**版本号**: P.26.12.01  
**PR 编号**: orchestration_pipeline  
**生成时间**: 2026-03-16 15:30:00

---

## 测试结果

- ✅ 测试通过：85 个
- ❌ 测试失败：0 个
- 📊 覆盖率：68.5%

---

## 变更文件

新增文件：
- `src/app/components/live-player/VideoPlayer.tsx`
- `src/app/components/live-player/VideoPlayer.test.tsx`

修改文件：
- `src/app/pages/point-management/index.ts`（路由入口）
- `package.json`

---

## Git 提交

**Commit**: P.26.12.01/feat [PR: orchestration_pipeline] [Feature: live-stream]: 实现 HTTP-FLV 直播播放组件  
**Author**: 赵敏 <zhaomin@example.com>  
**Date**: 2026-03-16 15:25:00
```
