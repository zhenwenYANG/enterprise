---
name: vitest-testing
description: Vitest unit testing guide for Algorithm Platform frontend. Use when writing tests for React components, especially Flow canvas components. Provides mock templates and test patterns.
---

# Skill: Vitest 单元测试

## 触发时机

- 开发新组件后需要写测试
- 修改组件逻辑需要更新测试
- 测试失败需要排查
- PR Pipeline Phase 3 自动触发

---

## 快速开始

### 测试文件位置

测试文件与源文件**同目录**，命名 `*.test.tsx` 或 `*.test.ts`。

```
src/app/components/flow/
├── FlowNode.tsx
└── FlowNode.test.tsx      ← 测试文件
```

### 运行测试

```bash
npm run test          # 运行所有测试
npm run test:watch    # 监听模式
```

### 查看覆盖率

```bash
npm run test -- --coverage
```

---

## 测试场景清单

### 基础渲染
- [ ] 组件正常渲染不报错
- [ ] 显示正确的文本/标签
- [ ] 应用正确的样式/颜色

### 用户交互
- [ ] 点击按钮触发回调
- [ ] 输入框内容变化触发 onChange
- [ ] 表单提交时数据格式正确

### 边界条件
- [ ] 空数据时不崩溃
- [ ] 超长文本正确处理
- [ ] 非法输入有验证

---

## 标准测试模板

提供 3 种测试模板：

1. **Canvas 组件测试** - 含 @xyflow/react mock
2. **表单组件测试** - 含用户交互
3. **代码编辑器测试** - 含 Monaco Editor mock

详见：`references/templates.md`

---

## Agent 使用指南

### 何时自动写测试

1. **新建组件** → 创建对应 `.test.tsx`
2. **修改组件逻辑** → 更新测试用例
3. **PR Pipeline Phase 3** → 为所有变更的组件写测试

### 测试用例数量参考

- 简单展示组件：5-10 个用例
- 表单/交互组件：10-20 个用例
- 复杂业务组件：20+ 个用例

### 典型测试文件结构

```tsx
// 1. imports
import { describe, it, expect, vi } from 'vitest'

// 2. mocks
vi.mock('@xyflow/react', () => ({ ... }))

// 3. helper functions
function makeProps(...) { ... }

// 4. tests
describe('ComponentName', () => {
  describe('基础渲染', () => { ... })
  describe('用户交互', () => { ... })
})
```

### 遇到问题

常见问题和解决方案见：`references/troubleshooting.md`

---

## 参考现有测试

项目中已有 3 个测试文件可参考：
- `types.test.ts` - 纯逻辑测试
- `FlowNode.test.tsx` - Canvas 组件测试
- `NodeConfigPanel.test.tsx` - 表单交互测试
