---
name: pr-dev-pipeline
description: Complete PR-to-development pipeline for Algorithm Platform frontend. Runs 4 phases - (0) prepare environment by generating ITERATION.md and module-level AGENTS.md, (1) implement frontend tasks, (2) write unit tests, (3) build and git push. Report generation happens in CI. Use when user says "执行PR流程", "处理PR", or references a PR document.
---

# Skill: PR 开发流程

## 触发方式

当用户说以下任一关键词时触发：
- "执行 PR 流程"
- "处理 PR"
- "执行 PR 开发"
- 引用 PR 文档（如 `@pull_request_orchestration_pipeline.md`）

## 输入要求

- **PR 文档路径**：用户需引用或指定 PR 文档路径
- **前端项目路径**：默认 `frontend_algorithm_platform/`

---

## 流程概览

### 4 个 Phase

```
Phase 0: 环境准备 → Phase 1: 开发实现 → Phase 2: 编写测试 → Phase 3: 构建提交
```

| Phase | 核心任务 | 产物 |
|-------|---------|------|
| 0 | 解析 PR，生成规范文件 | ITERATION.md + 模块级 AGENTS.md + tech-stack.mdc |
| 1 | 实现前端功能 | 代码变更 |
| 2 | 编写单元测试 | 测试文件 |
| 3 | 构建并提交代码 | Git commit + push |

**报告生成**：在 GitLab CI 的 `report` 阶段执行，不在本地。

---

## Phase 0: 环境准备

**目标**：从 PR 文档生成开发所需的规范文件，不写代码

**核心步骤**：
1. 解析 PR 文档（版本号、Feature 列表、技术栈）
2. 提取代码功能层级
3. **归档旧 ITERATION.md**（如存在）到 `.cursor/history/`
4. 更新 `.cursor/rules/tech-stack.mdc`
5. 生成新 `ITERATION.md`
6. 生成/更新模块级 `AGENTS.md`（按代码功能层级，增量更新）

详细步骤见：`references/phase-0-prepare.md`

---

## Phase 1: 开发实现

**目标**：根据 PR 任务实现前端功能

**核心步骤**：
1. 读取 `ITERATION.md` 获取本周任务
2. 读取对应模块的 `AGENTS.md`
3. 逐个实现前端任务
4. 更新模块 `AGENTS.md` 的"反馈与变更记录"

详细步骤见：`references/phase-1-develop.md`

---

## Phase 2: 编写测试

**目标**：为变更的组件编写单元测试

**核心步骤**：
1. 使用 `git diff` 查看变更文件
2. 为每个 `.tsx` 组件创建/更新 `.test.tsx`（**覆盖更新**，不是增量追加）
3. 使用 `vitest-testing` skill 的测试模板
4. 运行测试验证通过

**注意**：测试文件应覆盖更新，删除无效测试，保留有效测试，测试当前代码行为。

详细步骤见：`references/phase-2-tests.md`

---

## Phase 3: 构建提交

**目标**：提交代码并推送到 GitLab

**核心步骤**：
1. 运行 `npm run build` 验证构建
2. 从 `ITERATION.md` 提取版本信息，自动生成规范化提交信息
3. 使用 `git commit` 提交代码
4. 推送到远程分支
5. 提示 CI 将生成报告

详细步骤见：`references/phase-3-build.md`

---

## 使用场景

### 场景 1: 处理新 PR

```
用户："执行 PR 流程 @pr_26_12/pull_request_orchestration_pipeline.md"

Agent:
- Phase 0: 生成 ITERATION.md 和模块级 AGENTS.md
- Phase 1: 实现流式播放、节点配置等功能
- Phase 2: 为新组件编写测试
- Phase 3: 提交并推送代码
```

### 场景 2: 继续未完成的 PR

```
用户："继续开发"

Agent:
- 读取 ITERATION.md 查看状态
- 从未完成任务开始执行
- 更新状态标记
```

### 场景 3: 单独执行某个 Phase

```
用户："只执行 Phase 2 测试"

Agent:
- 跳过 Phase 0 和 Phase 1
- 直接执行测试编写
```

---

## Agent 使用指南

### 何时自动触发

当用户提到"执行 PR"、"处理 PR"，或引用 PR 文档时**自动**执行。

### 执行原则

1. **按顺序执行**：Phase 0 → 1 → 2 → 3
2. **增量更新**：模块级 AGENTS.md 只追加变更，不重写
3. **跳过重复**：如 ITERATION.md 已存在且版本号一致，询问是否覆盖
4. **错误处理**：任何阶段失败，停止流程并报告

### 关键决策

**生成模块 AGENTS.md 时**：
- 按**代码功能层级**（如 `src/app/pages/point-management/`），不按 Feature
- 多个 Feature 涉及同一层级 → 合并到一个模块 AGENTS.md
- 使用**增量更新**，在"反馈与变更记录"追加本周 PR 的变更

**技术栈更新时**：
- 对比 PR 技术栈表格与现有 `tech-stack.mdc`
- 有变更 → 覆盖更新
- 无变更 → 跳过

---

## 参考文档

- `references/phase-0-prepare.md` - Phase 0 详细步骤和模板
- `references/phase-1-develop.md` - Phase 1 任务筛选和实现流程
- `references/phase-2-tests.md` - Phase 2 测试编写规范
- `references/phase-3-build.md` - Phase 3 提交和推送流程

---

## 相关 Skills

本 Skill 会自动调用：
- `supabase-dev` - 数据库操作
- `vitest-testing` - 测试编写
- `cicd-pipeline` - 构建配置（仅在 Phase 3 检查）
