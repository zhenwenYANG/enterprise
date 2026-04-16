# 测试模板

## 1. Canvas 组件测试（含 @xyflow/react）

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { YourComponent } from './YourComponent'

// Mock @xyflow/react（必需，jsdom 不支持）
vi.mock('@xyflow/react', () => ({
  Handle: () => null,
  Position: { Left: 'left', Right: 'right' },
  useReactFlow: () => ({
    deleteElements: vi.fn(),
    setNodes: vi.fn(),
    setEdges: vi.fn(),
  }),
}))

// Mock shadcn/ui 弹窗组件（如需要）
vi.mock('../ui/context-menu', () => ({
  ContextMenu: ({ children }: any) => <div>{children}</div>,
  ContextMenuTrigger: ({ children }: any) => <div>{children}</div>,
  ContextMenuContent: ({ children }: any) => <div>{children}</div>,
  ContextMenuItem: ({ children, onSelect }: any) => (
    <button onClick={onSelect}>{children}</button>
  ),
}))

describe('YourComponent', () => {
  it('渲染基本元素', () => {
    render(<YourComponent data={{ label: '测试' }} />)
    expect(screen.getByText('测试')).toBeInTheDocument()
  })
})
```

---

## 2. 表单组件测试（含用户交互）

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

describe('FormComponent', () => {
  it('用户输入后触发回调', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    
    render(<FormComponent onSave={onSave} />)
    
    const input = screen.getByLabelText('名称')
    await user.type(input, '新名称')
    await user.click(screen.getByText('保存'))
    
    expect(onSave).toHaveBeenCalledWith({ name: '新名称' })
  })
})
```

---

## 3. Monaco Editor 组件测试

```tsx
// Mock Monaco Editor
vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: any) => (
    <textarea
      data-testid="monaco-editor"
      value={value}
      onChange={e => onChange?.(e.target.value)}
    />
  ),
}))

describe('CodeEditor', () => {
  it('代码编辑后触发保存', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    
    render(<CodeEditor code="" onSave={onSave} />)
    
    const editor = screen.getByTestId('monaco-editor')
    await user.type(editor, 'console.log("test")')
    await user.click(screen.getByText('保存'))
    
    expect(onSave).toHaveBeenCalledWith('console.log("test")')
  })
})
```

---

## 常用 Mock 模式

### Supabase

```tsx
vi.mock('@/lib/supabase', () => ({
  default: {
    from: () => ({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
      update: vi.fn().mockResolvedValue({ data: null, error: null }),
      delete: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
  },
}))
```

### React Router

```tsx
vi.mock('react-router', () => ({
  useNavigate: () => vi.fn(),
  useParams: () => ({ id: 'test-id' }),
}))
```

### window.dispatchEvent

```tsx
it('触发自定义事件', () => {
  const listener = vi.fn()
  window.addEventListener('flow:openConfig', listener)
  
  render(<YourComponent nodeId="n1" />)
  fireEvent.click(screen.getByText('配置'))
  
  expect(listener).toHaveBeenCalledWith(
    expect.objectContaining({ detail: 'n1' })
  )
})
```

---

## 测试组织

### describe 分组

```tsx
describe('ComponentName', () => {
  describe('基础渲染', () => {
    it('...')
  })
  
  describe('用户交互', () => {
    it('...')
  })
  
  describe('边界情况', () => {
    it('...')
  })
})
```

### beforeEach 复用

```tsx
describe('ComponentName', () => {
  let mockFn: any
  
  beforeEach(() => {
    mockFn = vi.fn()
  })
  
  it('测试 1', () => {
    render(<Component onSave={mockFn} />)
    // ...
  })
})
```

---

## 覆盖率配置

当前配置（vitest.config.ts）：
- **覆盖范围**: `src/app/**/*.{ts,tsx}`
- **排除**: `src/app/components/ui/**`（shadcn 组件）
- **Reporter**: text + json-summary + cobertura
