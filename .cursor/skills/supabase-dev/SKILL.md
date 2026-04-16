---
name: supabase-dev
description: Supabase development integration guide for Algorithm Platform. Tells Agent WHEN and HOW to use Supabase MCP tools during frontend development lifecycle - from schema design to testing. Trigger when developing features that need database operations.
compatibility: Requires Supabase MCP tools configured
---

# Skill: Supabase 开发集成指南

## 核心目标

指导 Agent 在**前端开发全流程**中正确使用 Supabase MCP 工具：
- **何时**需要操作数据库（DDL/DML）
- **如何**验证前端和数据库的对接
- **怎样**排查和解决数据问题

## 触发时机

在以下开发场景中**自动**使用本 Skill：
1. **开发新功能** - 需要新表或新字段时
2. **前端联调** - 验证 API 调用结果时
3. **数据调试** - 查看/修改测试数据时
4. **BUG 排查** - 数据不符合预期时
5. **迁移管理** - 查看/回滚数据库变更时

---

## MCP 工具清单

| 工具 | 用途 |
|------|------|
| `execute_sql` | 查询/修改数据（DML） |
| `apply_migration` | 数据库结构变更（DDL） |
| `list_migrations` | 查看迁移历史 |
| `get_advisors` | 安全/性能建议 |
| `generate_typescript_types` | 生成类型定义 |

详细用法见：`references/mcp-tools.md`

---

## 当前数据库结构

### 10 个核心表（+ 业务编排块模板）

| 表名 | 主要字段 | 说明 |
|------|---------|------|
| `tb_flow` | id, tab_id, name, status, viewport | 编排流程主表 |
| `tb_flow_node` | id, flow_id, node_id, node_type, position_x/y | 流程节点表 |
| `tb_flow_edge` | id, flow_id, edge_id, source/target_node_id | 流程连线表 |
| `tb_node_template` | id, template_id, name, category, default_config | 节点模板表 |
| `tb_point` | id, point_id, name, status, ipc_url, fps | 点位管理 |
| `tb_stream_system_config` | id=1 单行，各配置项为列 | 点位管理-系统配置（宽表，非 KV 多行、非整包 JSON） |
| `tb_media_asset_group` | id, parent_id, name, sort_order | 媒体素材树形分组 |
| `tb_media_asset` | id, md5, group_id, file_name, asset_type, scene | 媒体文件素材 |
| `tb_transform_model` | id, model_id, task_type, param_scale, status, quantize_precision, deployment_ip | Transform 模型 |
| `tb_inference_server` | id, machine_code_id, server_name, status, gpu_model, internal_ip | 推理服务器 |
| `tb_event` | id, event_id, event_type, point_id | 事件记录 |
| `tb_flow_version` | id, flow_id, version_num, nodes(jsonb) | 流程版本 |
| `cs_user` | id, username, email, password, is_admin | 用户认证 |
| `workflow_node_configs` | node_type, schema_json, **group_type** | 业务编排默认块；`group_type` 与侧栏 palette 分组一致（见 `references/schema.md` §11） |

**重要变化**：
- 原 `tb_flow` 的 `nodes` 和 `edges` JSONB 字段已拆分为独立表
- 新增 `tb_node_template` 节点模板表，支持动态节点类型管理
- 外键关系：`tb_flow_node.flow_id` 和 `tb_flow_edge.flow_id` → `tb_flow.id`

**注意**：表结构灵活可调整，可按需添加新表和字段。

完整字段说明见：`references/schema.md`

---

## 开发流程集成

### 阶段 1: 需求分析

**何时**：收到新功能 PR 时

**操作**：查看表结构，确认是否需要新表/字段

```sql
-- 查看所有表
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- 查看表字段
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'tb_flow';
```

### 阶段 2: 数据库变更

**何时**：确定需要新表或字段时

**重要规则**：
- ✅ DDL 操作**必须**使用 `apply_migration`
- ✅ 迁移命名使用 `snake_case`
- ✅ 必须使用 `IF NOT EXISTS` 保证幂等性

**示例 - 添加字段**：
```typescript
await user-supabase-apply_migration({
  name: "add_tags_to_flow",
  query: `ALTER TABLE tb_flow ADD COLUMN IF NOT EXISTS tags jsonb DEFAULT '[]';`
})
```

**示例 - 创建新表**：
```typescript
await user-supabase-apply_migration({
  name: "create_tb_model",
  query: `
    CREATE TABLE IF NOT EXISTS tb_model (
      id bigserial PRIMARY KEY,
      model_id varchar(50) UNIQUE NOT NULL,
      name varchar(100) NOT NULL,
      status varchar(20) DEFAULT 'loaded',
      created_at timestamptz DEFAULT now()
    );
  `
})
```

详见：`references/mcp-tools.md`

### 阶段 3: 测试数据准备

**何时**：前端开发需要测试数据时

**使用工具**：`execute_sql`（DML 操作）

```sql
-- 插入流程测试数据
INSERT INTO tb_flow (tab_id, name, status, nodes, edges)
VALUES ('flow-test-001', '测试流程', 'draft', '[]'::jsonb, '[]'::jsonb)
RETURNING id, name;
```

### 阶段 4: 前端联调验证

**何时**：前端保存数据后

**操作**：立即查询验证数据正确性

```sql
-- 验证流程保存
SELECT id, tab_id, name, 
       jsonb_array_length(nodes) as node_count
FROM tb_flow
WHERE tab_id = 'flow-xxx'
ORDER BY created_at DESC LIMIT 1;
```

### 阶段 5: 数据调试

**何时**：数据不符合预期时

**操作**：排查数据问题并修复

```sql
-- 检查 JSONB 字段完整性
SELECT id, name FROM tb_flow 
WHERE jsonb_array_length(nodes) = 0;

-- 修复空数据
UPDATE tb_flow SET nodes = '[]'::jsonb WHERE nodes IS NULL;
```

详见：`references/troubleshooting.md`

---

## 常用 SQL 速查

基础查询模式：

```sql
-- 查询编排流程
SELECT id, name, status FROM tb_flow ORDER BY created_at DESC;

-- JSONB 操作
SELECT node->>'id' as node_id FROM tb_flow, 
  jsonb_array_elements(nodes) as node WHERE id = 12;

-- 统计
SELECT status, COUNT(*) FROM tb_flow GROUP BY status;
```

更多模式见：`references/sql-patterns.md`

---

## 开发最佳实践

### 1. DDL 操作规范
- ✅ 使用 `apply_migration` 执行所有 DDL
- ✅ 迁移命名使用 `snake_case`
- ✅ 始终使用 `IF NOT EXISTS` / `IF EXISTS`
- ❌ 不要用 `execute_sql` 执行 DDL

### 2. 前端对接流程
1. 前端保存数据 → 用 `execute_sql` 验证
2. 检查 JSONB 字段完整性
3. 验证外键关联
4. 确认时间戳字段更新

### 3. 测试数据管理
- 开发环境：`environment = 'testing'`
- 测试数据：使用固定前缀（如 `MP-TEST-`）
- 清理策略：定期删除 `status = 'draft'` 的测试数据

---

## Agent 使用指南

### 何时自动触发

Agent 应在以下情况**自动使用**本 Skill（无需用户明确要求）：

1. **收到新功能 PR** → 阶段 1: 检查是否需要新表/字段
2. **编写涉及 Supabase 的代码** → 阶段 3: 准备测试数据
3. **前端调用 `supabase.from()` 后** → 阶段 4: 验证数据
4. **用户报告数据问题** → 阶段 5: 排查修复

### 典型对话

**用户**："实现流程标签功能"

**Agent 应该**（自动执行）：
1. 读取本 Skill
2. 阶段 1 - 检查 `tb_flow` 表结构
3. 确认需要添加 `tags` 字段
4. 阶段 2 - 使用 `apply_migration` 添加字段
5. 阶段 3 - 插入测试数据
6. 提供前端代码示例
7. 阶段 4 - 验证保存结果

**用户不需要说**："查询表结构"、"添加字段"、"验证数据"。

---

## 参考文档

- `references/schema.md` - 完整表结构和字段说明
- `references/sql-patterns.md` - 常用 SQL 查询模式
- `references/mcp-tools.md` - MCP 工具使用详解
- `references/troubleshooting.md` - 常见问题排查
