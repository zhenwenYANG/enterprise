# Supabase 问题排查

## 问题 1: 查询报错 "password authentication failed"

**错误信息**：
```
PgMetaDatabaseError: password authentication failed for user "supabase_read_only_user"
```

**原因**：`list_tables` 工具使用只读用户，权限不足

**解决方案**：

使用 `execute_sql` 查询 `information_schema`：

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

---

## 问题 2: JSONB 查询返回空

**症状**：明明有数据，但查询结果为空

**原因**：JSONB 操作符使用错误

**解决方案**：

理解操作符区别：
- `->` 返回 JSONB 类型，用于嵌套查询
- `->>` 返回 text 类型，用于最终值
- `@>` 用于包含查询

```sql
-- ❌ 错误：类型不匹配
SELECT * FROM tb_flow WHERE nodes ->> 'id' = 'n1';

-- ✅ 正确：展开数组后查询
SELECT * FROM tb_flow 
WHERE EXISTS (
  SELECT 1 FROM jsonb_array_elements(nodes) as node
  WHERE node ->> 'id' = 'n1'
);

-- ✅ 或使用包含操作符
SELECT * FROM tb_flow 
WHERE nodes @> '[{"id": "n1"}]'::jsonb;
```

---

## 问题 3: 迁移执行失败 "已存在"

**错误信息**：
```
ERROR: column "tags" of relation "tb_flow" already exists
```

**原因**：字段或表已存在，迁移未使用 `IF NOT EXISTS`

**解决方案**：

修改迁移 SQL，添加条件检查：

```sql
-- ❌ 错误
ALTER TABLE tb_flow ADD COLUMN tags jsonb;

-- ✅ 正确
ALTER TABLE tb_flow ADD COLUMN IF NOT EXISTS tags jsonb;
```

---

## 问题 4: 前端保存后查询不到数据

**症状**：前端调用 `supabase.from('tb_flow').insert()` 返回成功，但查询不到

**排查步骤**：

1. 检查事务是否提交
2. 验证查询条件
```sql
SELECT * FROM tb_flow ORDER BY created_at DESC LIMIT 5;
```
3. 检查 RLS 策略
```typescript
await user-supabase-get_advisors({ type: 'security' })
```
4. 确认前端使用正确的 anon key

---

## 问题 5: JSONB 数组操作失败

**症状**：更新 nodes 数组后数据丢失

**常见错误**：

```sql
-- ❌ 错误：直接赋值会覆盖整个数组
UPDATE tb_flow SET nodes = '[]';

-- ✅ 正确：使用 JSONB 操作符
UPDATE tb_flow SET nodes = nodes || '[{"new": "node"}]'::jsonb;
```

**追加元素**：
```sql
UPDATE tb_flow SET nodes = nodes || '[{"id": "n99"}]'::jsonb;
```

**删除元素（按索引）**：
```sql
UPDATE tb_flow SET nodes = nodes - 0;  -- 删除第一个
```

---

## 问题 6: 外键关联错误

**症状**：流程版本无法关联到流程

**排查**：

```sql
-- 检查孤立版本记录
SELECT fv.id, fv.flow_id, fv.version_num
FROM tb_flow_version fv
LEFT JOIN tb_flow f ON fv.flow_id = f.tab_id
WHERE f.id IS NULL;
```

**修复**：

```sql
-- 删除孤立记录
DELETE FROM tb_flow_version
WHERE flow_id NOT IN (SELECT tab_id FROM tb_flow);
```

---

## 问题 7: 数据类型不匹配

**症状**：前端无法解析 status 字段

**排查**：

```sql
SELECT id, point_id, status, pg_typeof(status) as type
FROM tb_point
LIMIT 5;
```

**修复**（如需统一类型）：

```sql
ALTER TABLE tb_point 
ALTER COLUMN status TYPE varchar(20) USING status::varchar;
```

---

## 调试技巧

### 1. 查看表数据量

```sql
SELECT 
    'tb_flow' as table_name, COUNT(*) as count FROM tb_flow
UNION ALL SELECT 'tb_point', COUNT(*) FROM tb_point
UNION ALL SELECT 'tb_event', COUNT(*) FROM tb_event;
```

### 2. 检查 JSONB 完整性

```sql
-- 检查空 nodes 的流程
SELECT id, name FROM tb_flow 
WHERE jsonb_array_length(nodes) = 0;

-- 检查节点缺少必要字段
SELECT id, name, node->>'id' as node_id
FROM tb_flow,
     jsonb_array_elements(nodes) as node
WHERE node->>'id' IS NULL OR node->>'type' IS NULL;
```

### 3. 查看最近变更

```sql
-- 查看最近更新的流程
SELECT id, name, updated_at 
FROM tb_flow 
ORDER BY updated_at DESC 
LIMIT 10;
```

---

## 安全注意事项

### 1. DDL 操作谨慎

- ✅ 使用 `apply_migration` 执行 DDL
- ❌ 不要用 `execute_sql` 执行 DDL
- ✅ 生产环境变更前在测试环境验证

### 2. 敏感数据脱敏

查询 RTSP URL 时不完整输出密码：

```sql
-- 脱敏显示
SELECT 
    point_id, 
    regexp_replace(ipc_url, '://[^:]+:[^@]+@', '://***:***@') as ipc_url
FROM tb_point;
```

### 3. 批量操作前验证

```sql
-- 先 SELECT 确认影响范围
SELECT COUNT(*) FROM tb_flow WHERE status = 'draft';

-- 确认后再 DELETE
DELETE FROM tb_flow WHERE status = 'draft';
```

### 4. 定期运行 advisors

```typescript
// 每周运行一次安全检查
await user-supabase-get_advisors({ type: 'security' })

// 发现性能问题时运行
await user-supabase-get_advisors({ type: 'performance' })
```
