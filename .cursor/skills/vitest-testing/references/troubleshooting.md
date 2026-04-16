# 常见问题排查

## 问题 1: "Cannot find module '@xyflow/react'"

**原因**：测试文件未 mock @xyflow/react

**解决方案**：

在测试文件顶部添加 mock：

```tsx
vi.mock('@xyflow/react', () => ({
  Handle: () => null,
  Position: { Left: 'left', Right: 'right' },
  useReactFlow: () => ({ deleteElements: vi.fn() }),
}))
```

参考：`references/templates.md` 中的 Canvas 组件测试模板

---

## 问题 2: "Cannot read properties of null (reading 'useContext')"

**原因**：组件依赖 React Context，测试时缺少 Provider

**解决方案**：

用 Provider 包裹组件：

```tsx
import { AuthProvider } from '@/app/contexts/AuthContext'

render(
  <AuthProvider>
    <YourComponent />
  </AuthProvider>
)
```

---

## 问题 3: "Warning: Received NaN for the `value` attribute"

**原因**：数字输入框 value 为 undefined/null

**解决方案**：

为数字字段设置默认值：

```tsx
// ❌ 错误
<input type="number" value={config.fps} />

// ✅ 正确
<input type="number" value={config.fps ?? 25} />
```

---

## 问题 4: 测试超时

**原因**：异步操作未正确 await

**解决方案**：

确保所有用户交互都 await：

```tsx
// ❌ 错误
userEvent.click(button)
expect(...)

// ✅ 正确
await user.click(button)
expect(...)
```

或者增加超时时间：

```tsx
it('异步操作', async () => {
  // ...
}, 10000) // 10秒超时
```

---

## 问题 5: Mock 不生效

**原因**：mock 定义在错误的位置

**解决方案**：

Mock 必须在测试文件顶部，导入之后立即定义：

```tsx
// ✅ 正确顺序
import { YourComponent } from './YourComponent'

vi.mock('@xyflow/react', () => ({ ... }))

describe('YourComponent', () => {
  // tests
})
```

```tsx
// ❌ 错误：mock 在 describe 内部
describe('YourComponent', () => {
  vi.mock('@xyflow/react', () => ({ ... })) // 太晚了
})
```

---

## 调试技巧

### 1. 查看渲染结果

```tsx
const { container } = render(<YourComponent />)
console.log(container.innerHTML) // 查看实际 HTML
```

### 2. 使用 screen.debug()

```tsx
render(<YourComponent />)
screen.debug() // 打印当前 DOM 树
```

### 3. 查看 Mock 调用记录

```tsx
const mockFn = vi.fn()
// ... 执行测试
console.log(mockFn.mock.calls) // 查看所有调用
```
