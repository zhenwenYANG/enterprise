# 常用 SQL 查询模式

## 基础查询

### 查看编排流程

```sql
-- 列出所有流程
SELECT id, tab_id, name, status,
       jsonb_array_length(nodes) as node_count,
       created_at
FROM tb_flow
ORDER BY created_at DESC;

-- 查看流程详情
SELECT name, 
       jsonb_pretty(nodes) as nodes_detail,
       jsonb_pretty(edges) as edges_detail
FROM tb_flow
WHERE tab_id = 'flow-xxx';
```

### 点位管理

```sql
-- 列出所有点位
SELECT point_id, name, status, stream_mode, fps
FROM tb_point
ORDER BY status DESC, created_at DESC;

-- 查看在线点位
SELECT point_id, name, ipc_url, fps
FROM tb_point
WHERE status = 1;
```

---

## JSONB 操作

### 查询包含特定节点类型的流程

```sql
SELECT id, name 
FROM tb_flow
WHERE nodes @> '[{"data": {"nodeType": "camera"}}]'::jsonb;
```

### 展开 JSONB 数组

```sql
SELECT 
    f.name as flow_name,
    node->>'id' as node_id,
    node->'data'->>'nodeType' as node_type,
    node->'data'->>'label' as label
FROM tb_flow f,
     jsonb_array_elements(f.nodes) as node
WHERE f.id = 12;
```

### 更新 JSONB 数组

```sql
-- 添加元素
UPDATE tb_flow
SET tags = tags || '["new_tag"]'::jsonb
WHERE id = 1;

-- 删除元素
UPDATE tb_flow
SET tags = tags - 'old_tag'
WHERE id = 1;

-- 替换整个数组
UPDATE tb_flow
SET nodes = '[...]'::jsonb
WHERE id = 1;
```

### JSONB 操作符

| 操作符 | 说明 | 示例 |
|--------|------|------|
| `->` | 返回 JSONB | `nodes -> 0` 返回第一个元素 |
| `->>` | 返回 text | `node ->> 'id'` 返回文本 |
| `@>` | 包含 | `nodes @> '[{"id": "n1"}]'` |
| `jsonb_array_elements()` | 展开数组 | 见上方示例 |
| `jsonb_array_length()` | 数组长度 | `jsonb_array_length(nodes)` |

---

## 统计聚合

### 按状态统计

```sql
-- 流程状态分布
SELECT status, COUNT(*) as count
FROM tb_flow
GROUP BY status;

-- 点位在线率
SELECT 
    COUNT(*) FILTER (WHERE status = 1) * 100.0 / COUNT(*) as online_rate
FROM tb_point;
```

### 计算平均值

```sql
-- 平均节点数
SELECT 
    status,
    COUNT(*) as flow_count,
    AVG(jsonb_array_length(nodes)) as avg_nodes,
    MAX(updated_at) as last_update
FROM tb_flow
GROUP BY status;
```

---

## 批量操作

### 批量插入

```sql
INSERT INTO tb_point (point_id, name, status, fps)
VALUES 
  ('MP-001', '点位1', 1, 25),
  ('MP-002', '点位2', 1, 25)
RETURNING id, point_id;
```

### 批量更新

```sql
-- 批量修改帧率
UPDATE tb_point
SET fps = 2, updated_at = now()
WHERE status = 1
RETURNING point_id, fps;
```

### UPSERT（冲突时更新）

```sql
INSERT INTO tb_point (point_id, name, status)
VALUES ('MP-001', '新点位', 1)
ON CONFLICT (point_id) 
DO UPDATE SET 
  name = EXCLUDED.name,
  status = EXCLUDED.status,
  updated_at = now();
```

---

## 关联查询

### 流程与版本

```sql
-- 查询流程及其最新版本
SELECT 
    f.id, f.name, f.status,
    MAX(fv.version_num) as latest_version,
    COUNT(fv.id) as version_count
FROM tb_flow f
LEFT JOIN tb_flow_version fv ON f.tab_id = fv.flow_id
GROUP BY f.id, f.name, f.status;
```

### 事件与点位

```sql
-- 查询点位及其事件数量
SELECT 
    p.point_id, p.name,
    COUNT(e.id) as event_count
FROM tb_point p
LEFT JOIN tb_event e ON p.point_id = e.point_id
GROUP BY p.id, p.point_id, p.name
ORDER BY event_count DESC;
```

---

## 数据清理

### 清除测试数据

```sql
-- 删除测试流程
DELETE FROM tb_flow 
WHERE environment = 'testing' AND status = 'draft';

-- 删除测试点位
DELETE FROM tb_point 
WHERE point_id LIKE 'MP-TEST-%';
```

### 重置状态

```sql
-- 重置流程为草稿
UPDATE tb_flow 
SET status = 'draft', updated_at = now()
WHERE status = 'deployed' AND updated_at < now() - interval '7 days';
```

---

## 性能优化

### 添加索引

```sql
-- 为常用查询字段添加索引
CREATE INDEX IF NOT EXISTS idx_flow_status ON tb_flow(status);
CREATE INDEX IF NOT EXISTS idx_point_status ON tb_point(status);

-- JSONB 字段使用 GIN 索引
CREATE INDEX IF NOT EXISTS idx_flow_nodes ON tb_flow USING GIN(nodes);
```

### 查看执行计划

```sql
EXPLAIN ANALYZE
SELECT * FROM tb_flow WHERE status = 'deployed';
```
