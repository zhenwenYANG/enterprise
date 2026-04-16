# Supabase MCP 工具使用详解

## 查询数据 - execute_sql

用于 SELECT、UPDATE、INSERT、DELETE 操作。

### SELECT 查询

```typescript
await user-supabase-execute_sql({
  query: "SELECT id, name, status FROM tb_flow ORDER BY created_at DESC"
})
```

### UPDATE 更新

```typescript
await user-supabase-execute_sql({
  query: `
    UPDATE tb_flow 
    SET status = 'deployed', updated_at = now()
    WHERE tab_id = 'flow-xxx'
    RETURNING *
  `
})
```

### INSERT 插入

```typescript
await user-supabase-execute_sql({
  query: `
    INSERT INTO tb_point (point_id, name, ipc_url, status)
    VALUES ('MP-004', '新点位', 'rtsp://...', 1)
    RETURNING id, point_id
  `
})
```

### DELETE 删除

```typescript
await user-supabase-execute_sql({
  query: "DELETE FROM tb_flow WHERE status = 'draft' AND environment = 'testing'"
})
```

---

## 数据库迁移 - apply_migration

用于 DDL 操作（CREATE/ALTER/DROP）。

### 添加字段

```typescript
await user-supabase-apply_migration({
  name: "add_tags_to_flow",
  query: `
    ALTER TABLE tb_flow 
    ADD COLUMN IF NOT EXISTS tags jsonb DEFAULT '[]'::jsonb;
    
    COMMENT ON COLUMN tb_flow.tags IS '流程标签数组';
  `
})
```

### 创建新表

```typescript
await user-supabase-apply_migration({
  name: "create_tb_model",
  query: `
    CREATE TABLE IF NOT EXISTS tb_model (
      id bigserial PRIMARY KEY,
      model_id varchar(50) UNIQUE NOT NULL,
      name varchar(100) NOT NULL,
      version varchar(20) NOT NULL,
      type varchar(50) NOT NULL,
      status varchar(20) DEFAULT 'loaded',
      config jsonb DEFAULT '{}'::jsonb,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    );
    
    -- 添加索引
    CREATE INDEX IF NOT EXISTS idx_model_status ON tb_model(status);
    CREATE INDEX IF NOT EXISTS idx_model_type ON tb_model(type);
    
    -- 添加注释
    COMMENT ON TABLE tb_model IS '模型管理表';
  `
})
```

### 修改字段类型

```typescript
await user-supabase-apply_migration({
  name: "extend_point_id_length",
  query: `
    ALTER TABLE tb_point 
    ALTER COLUMN point_id TYPE varchar(100);
  `
})
```

### 删除字段

```typescript
await user-supabase-apply_migration({
  name: "remove_deprecated_field",
  query: `
    ALTER TABLE tb_point 
    DROP COLUMN IF EXISTS old_field;
  `
})
```

### 创建外键

```typescript
await user-supabase-apply_migration({
  name: "add_foreign_key_constraint",
  query: `
    ALTER TABLE tb_flow_version
    ADD CONSTRAINT fk_flow_version_flow
    FOREIGN KEY (flow_id) REFERENCES tb_flow(tab_id)
    ON DELETE CASCADE;
  `
})
```

---

## 迁移管理 - list_migrations

查看所有迁移历史。

```typescript
await user-supabase-list_migrations()
```

**返回示例**：
```json
[
  {"version": "20260313081154", "name": "create_tb_flow"},
  {"version": "20260313081502", "name": "tb_flow_rls_policy"},
  {"version": "20260313090408", "name": "alter_tb_flow_add_columns"}
]
```

---

## 安全检查 - get_advisors

### 安全建议

```typescript
await user-supabase-get_advisors({ type: "security" })
```

检查：
- 缺少 RLS 策略的表
- 未加密的敏感字段
- 权限配置问题

### 性能建议

```typescript
await user-supabase-get_advisors({ type: "performance" })
```

检查：
- 缺少索引的字段
- 慢查询
- 表膨胀问题

**最佳实践**：
- 每次迁移后运行一次安全检查
- 定期运行性能检查

---

## 类型生成 - generate_typescript_types

生成 TypeScript 类型定义。

```typescript
await user-supabase-generate_typescript_types()
```

生成的类型可用于前端：
```typescript
import { Database } from './types/supabase'

type Flow = Database['public']['Tables']['tb_flow']['Row']
type FlowInsert = Database['public']['Tables']['tb_flow']['Insert']
```

---

## 日志查询 - get_logs

### API 日志

```typescript
await user-supabase-get_logs({ service: "api" })
```

### 数据库日志

```typescript
await user-supabase-get_logs({ service: "postgres" })
```

### 认证日志

```typescript
await user-supabase-get_logs({ service: "auth" })
```

**用途**：
- 排查 API 调用失败
- 查看慢查询
- 调试认证问题

---

## DDL vs DML 决策

### 使用 apply_migration（DDL）

- CREATE TABLE
- ALTER TABLE
- DROP TABLE
- CREATE INDEX
- 任何结构变更

### 使用 execute_sql（DML）

- SELECT
- INSERT
- UPDATE
- DELETE
- 任何数据操作

---

## 迁移命名规范

使用 `snake_case`：

- ✅ `add_tags_to_flow`
- ✅ `create_tb_model`
- ✅ `remove_deprecated_field`
- ❌ `addTagsToFlow`（不要用 camelCase）
- ❌ `add-tags-to-flow`（不要用 kebab-case）

---

## 最佳实践

### 1. 幂等性

所有迁移必须使用 `IF NOT EXISTS` / `IF EXISTS`：

```sql
-- ✅ 正确
ALTER TABLE tb_flow ADD COLUMN IF NOT EXISTS tags jsonb;

-- ❌ 错误（重复运行会失败）
ALTER TABLE tb_flow ADD COLUMN tags jsonb;
```

### 2. RETURNING 子句

修改数据后立即查看结果：

```sql
UPDATE tb_point SET status = 1 WHERE point_id = 'MP-001'
RETURNING *;
```

### 3. 事务安全

复杂操作使用事务：

```sql
BEGIN;
  UPDATE tb_flow SET status = 'deployed' WHERE id = 1;
  INSERT INTO tb_flow_version (flow_id, version_num) VALUES ('flow-1', 2);
COMMIT;
```

### 4. 批量操作前先 SELECT

```sql
-- 先查看影响范围
SELECT id, name FROM tb_flow WHERE status = 'draft';

-- 确认后再删除
DELETE FROM tb_flow WHERE status = 'draft';
```
