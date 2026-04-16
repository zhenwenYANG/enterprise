# Phase 1: 开发实现

## 目标

根据 PR 任务实现前端功能。

---

## Step 1.1: 读取本周任务

从 `ITERATION.md` 获取：
- 本周 Feature 列表
- Feature 状态（待开始/进行中/已完成）
- 负责人分工

**筛选前端任务**：
- 负责人包含前端人员
- 代码层级包含 `src/app/`

---

## Step 1.2: 逐个实现任务

### 对每个前端 Feature

1. **读取模块 AGENTS.md**：获取模块上下文
2. **实现功能**：根据 PR 任务描述编写代码
3. **调用相关 Skill**：
   - 涉及数据库 → 使用 `supabase-dev` skill
   - 新增组件 → 参考 `tech-stack.mdc` 规范
   - 表单逻辑 → 使用 `react-hook-form`
   - 样式 → 使用 Tailwind CSS

### 任务筛选规则

**优先级排序**：
1. 阻塞任务（其他任务依赖）
2. 上周遗留任务
3. 本周新任务

**跳过条件**：
- 状态已标记"✅ 已完成"
- 标记"❌ 已取消"
- 负责人不是前端

---

## Step 1.3: 数据库集成

如 Feature 涉及数据库操作：

1. **自动使用 `supabase-dev` skill**
2. **检查表结构**：是否需要新表/字段
3. **执行迁移**（如需要）：使用 `apply_migration`
4. **准备测试数据**：使用 `execute_sql`
5. **验证前端对接**：保存后查询验证

详见：`supabase-dev` skill

---

## Step 1.4: 前端代码规范

### 组件创建

**React 组件**：
```tsx
import { useState } from 'react'
import { Button } from '@/app/components/ui/button'

export function MyComponent() {
  const [state, setState] = useState('')
  
  return (
    <div>
      <Button>...</Button>
    </div>
  )
}
```

### 样式规范

**使用 Tailwind CSS**：
```tsx
<div className="flex items-center gap-2 p-4 bg-zinc-50">
  <Button className="w-full">...</Button>
</div>
```

**动态样式**：
```tsx
<div style={{ color: nodeColor }}>...</div>
```

### 图标规范

**使用 lucide-react**：
```tsx
import { Play, Pause, Volume2 } from 'lucide-react'

<Button>
  <Play className="w-4 h-4" />
</Button>
```

---

## Step 1.5: 更新模块 AGENTS.md

完成 Feature 后：

1. 读取对应模块的 `AGENTS.md`
2. 在"## 反馈与变更记录"追加本次变更：
   - PR 版本号
   - Feature ID
   - 变更要点
   - 影响范围（新增/修改文件，依赖变更）

**示例**：

```markdown
### P.26.12.01 - orchestration_pipeline

**PR 来源**: [pull_request_orchestration_pipeline.md](...)  
**变更日期**: 2026-03-16  
**Feature**: feature/live-stream-playback

**变更要点**：
- 新增 `VideoPlayer` 组件支持 HTTP-FLV
- 集成 `mpegts.js` 处理流媒体

**影响范围**：
- 新增文件：`VideoPlayer.tsx`
- 依赖变更：新增 `mpegts.js@1.7.3`
```

---

## Step 1.6: 更新 ITERATION.md 状态

每完成一个 Feature：

```markdown
| Feature ID | 代码层级 | 负责人 | 状态 |
|-----------|---------|--------|------|
| feature/live-stream-playback | ... | @赵敏 | ✅ 已完成 |
```

---

## 常见场景处理

### 场景 1: 需要新表

```typescript
// 自动触发 supabase-dev skill
await user-supabase-apply_migration({
  name: "create_tb_model",
  query: `CREATE TABLE IF NOT EXISTS tb_model (...);`
})
```

### 场景 2: 需要新依赖

1. 检查 `tech-stack.mdc` 是否允许
2. 如允许，运行 `npm install {package}`
3. 更新 `tech-stack.mdc` 的"新增本周"列表

### 场景 3: 修改现有组件

1. 读取现有组件代码
2. 理解现有逻辑
3. 最小化变更
4. 保留现有测试

---

## 输出确认

完成 Phase 1 后，确认：

- [ ] 所有前端 Feature 已实现
- [ ] 模块 AGENTS.md 已更新"反馈与变更记录"
- [ ] ITERATION.md 状态已更新
- [ ] 代码符合规范（Tailwind CSS、lucide-react、shadcn/ui）

**提示用户**：开发完成，可以开始 Phase 2 测试。
