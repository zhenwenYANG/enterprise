# Phase 2: 编写测试

## 目标

为变更的组件编写单元测试。

---

## Step 2.1: 查看变更文件

使用 Git 查看本次变更：

```bash
git diff --name-only --diff-filter=AM
```

**筛选规则**：
- 只关注 `.tsx` 和 `.ts` 文件
- 排除 `src/app/components/ui/`（shadcn 组件）
- 排除配置文件（`*.config.ts`）

---

## 测试文件更新策略

### 覆盖更新原则

测试文件应该**覆盖更新**，不是增量追加：

- ✅ 测试**当前代码**的功能和行为
- ✅ 删除不再相关的旧测试用例
- ✅ 保留仍然有效的测试
- ❌ 不要累积所有历史测试

### 何时覆盖

**组件逻辑变更**：
- 删除测试旧逻辑的用例
- 添加测试新逻辑的用例

**Props 变更**：
- 删除测试旧 Props 的用例
- 添加测试新 Props 的用例

**重构**：
- 内部实现变更，但行为不变 → 测试不变
- 行为变更 → 覆盖更新测试

### 测试文件长度指南

| 组件类型 | 推荐测试行数 |
|---------|------------|
| 简单展示组件 | 50-100 行 |
| 表单/交互组件 | 100-200 行 |
| 复杂业务组件 | 200-400 行 |

如果测试文件超过 500 行 → 考虑拆分组件或重构测试。

---

## Step 2.2: 为每个组件创建测试

### 检查测试文件

对每个变更的 `.tsx` 文件：

```
src/app/components/live-player/VideoPlayer.tsx
→ 检查是否存在 VideoPlayer.test.tsx
→ 不存在 → 创建新测试
→ 已存在 → **覆盖更新**测试用例（删除无效测试，保留有效测试）
```

**覆盖更新流程**：
1. 读取现有测试文件
2. 理解现有测试覆盖的场景
3. 对比当前组件代码
4. 删除不再相关的测试用例
5. 保留仍然有效的测试用例
6. 添加新功能的测试用例

### 使用测试模板

**自动调用 `vitest-testing` skill**，选择合适的模板：

1. **Canvas 组件** - 使用 `@xyflow/react` mock 模板
2. **表单组件** - 使用用户交互模板
3. **代码编辑器** - 使用 Monaco Editor mock 模板
4. **普通组件** - 使用基础渲染模板

---

## Step 2.3: 测试覆盖场景

### 基础渲染

```tsx
describe('VideoPlayer', () => {
  it('渲染播放器容器', () => {
    render(<VideoPlayer url="rtsp://..." />)
    expect(screen.getByTestId('video-player')).toBeInTheDocument()
  })
})
```

### 用户交互

```tsx
it('点击播放按钮触发播放', async () => {
  const user = userEvent.setup()
  render(<VideoPlayer url="rtsp://..." />)
  
  await user.click(screen.getByRole('button', { name: /播放/i }))
  
  expect(screen.getByRole('button', { name: /暂停/i })).toBeInTheDocument()
})
```

### 边界情况

```tsx
it('URL 为空时显示错误提示', () => {
  render(<VideoPlayer url="" />)
  expect(screen.getByText(/无效的流地址/i)).toBeInTheDocument()
})
```

---

## Step 2.4: Mock 依赖

### mpegts.js

```tsx
vi.mock('mpegts.js', () => ({
  default: {
    createPlayer: vi.fn(() => ({
      attachMediaElement: vi.fn(),
      load: vi.fn(),
      play: vi.fn(),
      pause: vi.fn(),
      destroy: vi.fn(),
    })),
    isSupported: vi.fn(() => true),
  },
}))
```

### @xyflow/react

```tsx
vi.mock('@xyflow/react', () => ({
  Handle: () => null,
  Position: { Left: 'left', Right: 'right' },
  useReactFlow: () => ({
    deleteElements: vi.fn(),
    setNodes: vi.fn(),
  }),
}))
```

### Supabase

```tsx
vi.mock('@/lib/supabase', () => ({
  default: {
    from: () => ({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
  },
}))
```

---

## Step 2.5: 运行测试

### 运行命令

```bash
npm run test
```

### 检查输出

- ✅ 所有测试通过 → 继续 Phase 3
- ❌ 有测试失败 → 修复后重新运行

### 查看覆盖率

```bash
npm run test -- --coverage
```

**目标覆盖率**：60% 以上

---

## Step 2.6: 常见测试问题修复

### 问题 1: "Cannot find module '@xyflow/react'"

**解决**：添加 mock（见 Step 2.4）

### 问题 2: "useContext" 错误

**解决**：用 Provider 包裹

```tsx
import { AuthProvider } from '@/app/contexts/AuthContext'

render(
  <AuthProvider>
    <YourComponent />
  </AuthProvider>
)
```

### 问题 3: 异步操作超时

**解决**：确保 await 用户交互

```tsx
// ❌ 错误
userEvent.click(button)
expect(...)

// ✅ 正确
await user.click(button)
expect(...)
```

详见：`vitest-testing/references/troubleshooting.md`

---

## 测试用例数量指南

| 组件类型 | 推荐用例数 |
|---------|----------|
| 简单展示组件 | 5-10 |
| 表单/交互组件 | 10-20 |
| 复杂业务组件 | 20+ |

---

## 输出确认

完成 Phase 2 后，确认：

- [ ] 所有变更的 `.tsx` 文件都有对应测试
- [ ] 测试全部通过
- [ ] 覆盖率达到 60% 以上
- [ ] 没有引入新的 linter 错误

**提示用户**：测试完成，可以开始 Phase 3 构建提交。
