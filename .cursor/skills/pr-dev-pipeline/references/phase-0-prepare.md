# Phase 0: 环境准备

## 目标

从 PR 文档生成开发所需的规范文件，不写代码。

---

## Step 0.1: 解析 PR 文档

读取 PR 文档，提取：

**基本信息**：
- 版本号（如 `P.26.12.01`）
- PR 编号（如 `orchestration_pipeline`）
- 创建日期
- 人员分工（前端/后端/算法/产品）

**技术栈信息**：
- 核心技术栈表格
- 新增库（如 `mpegts.js`）
- 移除库（如 `@mui/material`）
- 禁止使用的库

**Feature 信息**（仅提取前端相关）：
- Feature ID
- Feature 描述
- 关联代码路径（筛选包含 `frontend/` 或 `src/app/` 的路径）
- 开发任务（筛选前端任务）
- 验收标准（筛选前端验收点）
- 依赖接口（筛选前端需对接的 API）
- 负责人（筛选前端负责人）

**其他信息**：
- Figma 设计稿链接
- 上周遗留任务
- 本周关注重点

---

## Step 0.2: 提取代码功能层级

从所有前端 Feature 的"关联代码路径"中提取**唯一的代码层级目录**。

**提取规则**：
- 路径 `frontend/src/app/pages/point-management/PointManagementPage.tsx` → 层级 `src/app/pages/point-management/`
- 路径 `frontend/src/app/components/live-player/VideoPlayer.tsx` → 层级 `src/app/components/live-player/`
- 路径 `frontend/src/app/components/flow/NodeConfigPanel.tsx` → 层级 `src/app/components/flow/`

**去重规则**：
- 多个 Feature 涉及同一层级 → 只记录一次
- 同一 Feature 涉及多个文件在同一目录 → 只记录该目录一次

**示例输出**：
```
代码层级清单：
- src/app/pages/point-management/
- src/app/components/live-player/
- src/app/components/flow/
- src/app/pages/model-management/
```

---

## Step 0.3: 更新根 AGENTS.md（条件触发）

**路径**：`frontend_algorithm_platform/AGENTS.md`

**仅在以下情况更新**：
1. 技术栈变更（新增/移除核心依赖）
2. 提交规范调整
3. 测试规范调整

**更新方式**：
- 读取当前 AGENTS.md
- 比对 PR 技术栈表格
- 如有差异：只更新"技术栈"章节，其他章节保持不变
- 如无差异：跳过

---

## Step 0.4: 更新 .cursor/rules/tech-stack.mdc

**路径**：`frontend_algorithm_platform/.cursor/rules/tech-stack.mdc`

**内容**：
```mdc
---
description: Algorithm Platform tech stack - synced from PR P.26.12.01
alwaysApply: true
---

# Tech Stack

## Use
- **React 18 + TypeScript + Vite** — framework and build tool
- **shadcn/ui** (`src/app/components/ui/`) — all UI components
- **@xyflow/react** — flow canvas
- **mpegts.js** — HTTP-FLV video playback (新增本周)
- ... (其他库)

## Forbidden
- ❌ `@mui/material` — removed
- ❌ `react-dnd` — use HTML5 drag-drop API

## Not yet implemented (do not stub)
- WebSocket debug panel — backend pending
```

**更新策略**：每周根据 PR 技术栈表格覆盖更新。

---

## Step 0.4.5: 归档旧 ITERATION.md

**路径**：`frontend_algorithm_platform/.cursor/ITERATION.md`

**归档流程**：

1. 检查 `ITERATION.md` 是否存在
2. 如存在：
   - 读取文件，提取版本号（如 `P.26.12.01`）
   - 创建归档目录：`.cursor/history/`（如不存在）
   - 复制到归档：`.cursor/history/P.26.12.01.md`
   - 提示：已归档旧版本
3. 如不存在：跳过归档

**注意**：
- 归档文件只读，不再修改
- 归档目录纳入版本控制（不在 .gitignore 中）
- 归档文件命名使用完整版本号（含项目编号 `P.`）

**归档目录结构示例**：
```
.cursor/
├── ITERATION.md                # 当前周（P.26.12.05）
├── history/
│   ├── P.26.11.01.md          # 第11周第1次
│   ├── P.26.11.05.md          # 第11周第5次
│   ├── P.26.12.01.md          # 第12周第1次
│   └── P.26.12.02.md          # 第12周第2次
├── plans/
└── rules/
```

**提取版本号示例**：
```bash
# 从 ITERATION.md 提取版本号
grep "^\\*\\*版本号\\*\\*:" .cursor/ITERATION.md | sed 's/.*: //' | tr -d ' '
# 输出：P.26.12.01
```

---

## Step 0.5: 生成 ITERATION.md

**路径**：`frontend_algorithm_platform/.cursor/ITERATION.md`

**内容模板**：

```markdown
# 本周迭代信息

**版本号**: P.26.12.01  
**PR 编号**: orchestration_pipeline  
**创建日期**: 2026-03-16  
**负责人**: 前端 @赵敏 / 后端 @顾杰 / 算法 @陈玲 @王爱俊 / 产品 @王锦升  
**PR 文档**: [pull_request_orchestration_pipeline.md](../../../pub/integrity/Product/Algorithm_Platform/PRD/pr_26_12/pull_request_orchestration_pipeline.md)

---

## 本周 Feature 列表（前端相关）

| Feature ID | 代码层级 | 负责人 | 状态 |
|-----------|---------|--------|------|
| feature/live-stream-playback | `src/app/components/live-player/` | @赵敏 | ⏳ 待开始 |
| feature/node-config-enhance | `src/app/components/flow/` | @赵敏 | ⏳ 待开始 |

**非前端范围**：
- Feature 3: 多路并行检测 - 后端 @顾杰（任务调度）
- Feature 4: 自动故障转移 - 算法 @陈玲（流切换策略）

---

## 本周技术栈变更

**新增**：
- `mpegts.js@1.7.3` - HTTP-FLV 视频播放

**移除**：
- 无

**禁止**：
- 保持现有禁止清单不变

---

## Figma 设计稿

[算法中台 - 点位管理改版](https://figma.com/...)

---

## 上周遗留

- [ ] 流程版本回退功能 - 本周继续（@赵敏）

---

## 本周关注重点

1. 视频流播放稳定性
2. 节点配置面板 UX 优化
3. 测试覆盖率达到 60%
```

**状态更新**：
- ⏳ 待开始
- 🚧 进行中
- ✅ 已完成
- ❌ 已取消

---

## Step 0.6: 生成/更新模块级 AGENTS.md

**路径模式**：`frontend_algorithm_platform/src/app/{层级}/AGENTS.md`

**生成规则**：
1. 对每个代码层级目录，检查是否已存在 `AGENTS.md`
2. 如不存在 → 创建新文件
3. 如已存在 → 增量更新（只追加"反馈与变更记录"）

**内容模板（新建）**：

```markdown
# 模块说明 - {模块名称}

**路径**: `{层级路径}`  
**功能**: {模块功能描述}  
**依赖**: {主要依赖库}

---

## 核心组件

### 组件 1: {组件名}

**用途**: {组件功能}  
**Props**: {主要 Props}  
**状态**: {主要 State}

---

## 数据流

{模块内数据流向说明}

---

## 技术细节

### 关键技术点

- {技术点 1}
- {技术点 2}

### 注意事项

- {注意事项 1}
- {注意事项 2}

---

## 反馈与变更记录

### P.26.12.01 - orchestration_pipeline

**PR 来源**: [pull_request_orchestration_pipeline.md](...)  
**变更日期**: 2026-03-16  
**Feature**: feature/live-stream-playback

**变更要点**：
- 新增 `VideoPlayer` 组件支持 HTTP-FLV
- 集成 `mpegts.js` 处理流媒体
- 添加播放控制（播放/暂停/音量）

**影响范围**：
- 新增文件：`VideoPlayer.tsx`, `useVideoPlayer.ts`
- 修改文件：无
- 依赖变更：新增 `mpegts.js@1.7.3`
```

**增量更新（已存在）**：

在"## 反馈与变更记录"章节**追加**本周 PR 信息：

```markdown
### P.26.12.02 - new_feature

**PR 来源**: [pull_request_new_feature.md](...)  
**变更日期**: 2026-03-23  
**Feature**: feature/xxx

**变更要点**：
- ...
```

---

## 输出确认

完成 Phase 0 后，确认以下文件已生成/更新：

- [ ] 旧 `ITERATION.md` 已归档到 `.cursor/history/`（如存在）
- [ ] `.cursor/rules/tech-stack.mdc`
- [ ] 新 `.cursor/ITERATION.md`
- [ ] 模块级 `AGENTS.md`（数量 = 代码层级数量）

**提示用户**：环境准备完成，可以开始 Phase 1 开发。
