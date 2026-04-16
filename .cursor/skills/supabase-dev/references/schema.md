# 数据库表结构详解

## 1. tb_flow - 编排流程主表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| tab_id | varchar | UNIQUE | 流程唯一标识 |
| name | varchar | NOT NULL | 流程名称 |
| status | varchar | DEFAULT 'draft' | 状态：draft/deployed/stopped |
| viewport | jsonb | DEFAULT '{...}' | 画布视图 {x, y, zoom} |
| description | varchar | DEFAULT '' | 流程描述 |
| environment | varchar | DEFAULT 'production' | 环境：testing/production |
| creator | varchar | DEFAULT 'admin' | 创建人用户名 |
| version | integer | DEFAULT 1 | 当前版本号 |
| is_published | boolean | DEFAULT false | 是否已发布 |
| published_at | timestamptz | NULL | 发布时间 |
| tags | text[] | NULL | 流程标签数组 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**重要变化**：
- ❌ 移除了 `nodes` 和 `edges` JSONB 字段
- ✅ 节点和边数据现在存储在独立的关系表中（`tb_flow_node` 和 `tb_flow_edge`）
- ✅ 新增 `version`、`is_published`、`published_at`、`tags` 字段

---

## 2. tb_flow_node - 流程节点表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| flow_id | bigint | FK → tb_flow.id | 关联流程 |
| node_id | varchar | NOT NULL | 节点唯一标识（如 n100） |
| node_type | varchar | NOT NULL | 节点类型（camera/model/function...） |
| label | varchar | DEFAULT '' | 节点显示标签 |
| display_name | varchar | NULL | 节点显示名称 |
| config | jsonb | DEFAULT '{}' | 节点配置（业务参数 + API 配置）|
| position_x | numeric | DEFAULT 0 | X 坐标 |
| position_y | numeric | DEFAULT 0 | Y 坐标 |
| template_id | varchar | FK → tb_node_template | 关联节点模板 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**重要变化**：
- ✅ API 配置（`api_protocol`, `api_method`, `api_path_template`, `api_timeout_ms`）不再作为独立字段存在
- ✅ 保存节点时，从 `tb_node_template` 读取 API 配置并自动合并到 `config` JSONB 字段中
- ✅ 这样既保持了数据库设计的规范性，又保证了前端为主的开发体验

**外键关系**：
- `flow_id` → `tb_flow.id` (CASCADE DELETE)
- `template_id` → `tb_node_template.template_id`

**索引**：
- `flow_id` + `node_id` 应有唯一约束

---

## 3. tb_flow_edge - 流程连线表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| flow_id | bigint | FK → tb_flow.id | 关联流程 |
| edge_id | varchar | NOT NULL | 连线唯一标识 |
| source_node_id | varchar | NOT NULL | 源节点 ID |
| target_node_id | varchar | NOT NULL | 目标节点 ID |
| source_handle | varchar | NULL | 源节点句柄（输出端口） |
| target_handle | varchar | NULL | 目标节点句柄（输入端口） |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**外键关系**：
- `flow_id` → `tb_flow.id` (CASCADE DELETE)

**注意**：
- `source_node_id` 和 `target_node_id` 引用的是 `tb_flow_node.node_id`（字符串），不是 `tb_flow_node.id`
- XYFlow 边的 ID 格式通常是 `xy-edge__<source>-<target>`

---

## 4. tb_node_template - 节点模板表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| template_id | varchar | UNIQUE | 模板唯一标识（tpl_camera） |
| name | varchar | NOT NULL | 模板名称 |
| category | varchar | NOT NULL | 分类：input/process/output |
| node_type | varchar | NOT NULL | 节点类型 |
| icon | varchar | NULL | 图标名称（lucide-react） |
| description | varchar | NULL | 模板描述 |
| default_config | jsonb | DEFAULT '{}' | 默认配置 |
| input_count | smallint | DEFAULT 1 | 节点输入端口数量 |
| output_count | smallint | DEFAULT 1 | 节点输出端口数量 |
| api_protocol | varchar | NULL | 默认 API 协议 |
| api_method | varchar | NULL | 默认 API 方法 |
| api_path_template | varchar | NULL | API 路径模板 |
| api_timeout_ms | integer | DEFAULT 30000 | 默认超时时间 |
| is_active | boolean | DEFAULT true | 是否启用 |
| sort_order | integer | DEFAULT 0 | 排序顺序 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**重要说明**：
- ✅ `icon` 字段已更新为 lucide-react 组件名（如 Video, FileVideo, Brain 等）
- ✅ `default_config` 已与前端 `DEFAULT_CONFIGS` 完全同步
- ✅ 新增 `input_count` 和 `output_count` 字段，定义节点的端口数量
- ✅ API 配置字段（`api_protocol`, `api_method`, `api_path_template`, `api_timeout_ms`）在保存节点时自动合并到节点的 `config` 中

**现有模板**（按 category 分类）：

### Input 节点
- `tpl_camera` - 摄像头实时视频流输入
- `tpl_video` - 本地视频文件输入
- `tpl_model` - AI 模型推理节点

### Process 节点
- `tpl_function` - 自定义函数处理
- `tpl_switch` - 条件分支路由
- `tpl_filter` - 数据过滤器
- `tpl_delay` - 延迟处理

### Output 节点
- `tpl_save` - 数据持久化存储
- `tpl_mqtt_out` - MQTT 消息发送
- `tpl_kafka` - Kafka 消息发送
- `tpl_http` - HTTP 请求发送
- `tpl_stream` - 视频流转发
- `tpl_capture` - 视频截图抓帧
- `tpl_preview` - 实时预览显示

---

## 5. tb_point - 点位管理

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| point_id | varchar | UNIQUE | 点位编号（MP-001） |
| name | varchar | NOT NULL | 点位名称 |
| status | smallint | CHECK 0–2 | 0=离线 / 1=在线 / 2=异常 |
| ops_status | varchar | CHECK | running=运行中 / maintenance=维护中 / fault=故障 |
| device_type | varchar | CHECK | bullet=枪机 / ptz=球机 / compute_monitor=算力监控 |
| transport_protocol | varchar | CHECK | ipc / rtsp / http（传输侧筛选，与 stream_mode 角色不同） |
| host_address | varchar | | 列表「地址」列展示，可从 URL 解析 |
| stream_mode | varchar | | ipc/nvr/auto |
| ipc_url | varchar | | IPC 直连 RTSP 地址 |
| nvr_url | varchar | | NVR 备用 RTSP 地址 |
| source_url | varchar | | 当前使用的流地址 |
| current_source | varchar | | 当前源：ipc/nvr |
| location | varchar | | 位置描述 |
| fps | integer | DEFAULT 25 | 帧率 |
| bitrate | varchar | | 码率 |
| latency | integer | | 延迟（ms） |
| uptime | varchar | | 运行时长 |
| serial_number | text | | 设备 SN（详情页 ID/SN） |
| recording_url | text | | 录像地址 |
| tags | text[] | DEFAULT '{}' | 详情页标签胶囊 |
| device_model | text | | 设备型号副标题 |
| edge_recognition_enabled | boolean | DEFAULT false | 边缘识别总开关 |
| edge_recognition_mode | varchar | CHECK none/face/vehicle | 识别模式 |
| recognition_file_count | integer | DEFAULT 0 | 识别文件数 |
| hot_zones | jsonb | DEFAULT '[]' | 热区数组，或整份 LabelMe JSON（含 `imageWidth`/`imageHeight`/`shapes`） |
| hot_zone_reference | jsonb | | 可选；`{ imageWidth, imageHeight }`，与 LabelMe 一致时详情页按该比例展示画面 |
| overlay_grid_enabled | boolean | DEFAULT false | 画面网格叠加 |
| overlay_crosshair_enabled | boolean | DEFAULT false | 十字线叠加 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

---

## 5.8 tb_stream_system_config - 监控点位系统配置（单行宽表）

| 结构 | 说明 |
|------|------|
| 固定 **一行** | `id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1)`，业务上仅 `id = 1` |
| 词条即列 | 各协议/巡检/告警等每项为独立列（`rtsp_port`、`patrol_interval_sec`、`patrol_metric_fps` 等），见前端 `streamSystemConfigKv.ts` 中 `StreamSystemConfigDbRow` |
| 类型 | 多为 `text`；巡检指标开关为 `boolean`；`updated_at` 为 `timestamptz` |

**迁移文件**：`docs/migrations/20260410_tb_stream_system_config.sql`

**RLS**：已启用；`anon` / `authenticated` 全表 CRUD 放行（与 `tb_point_group` 开发策略一致）。

---

## 5.9 tb_media_asset_group - 媒体素材树形分组

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | uuid | PK | `gen_random_uuid()` |
| parent_id | uuid | FK → 本表 `ON DELETE SET NULL` | 父节点；根为 `NULL` |
| name | text | NOT NULL | 分组名称 |
| sort_order | integer | NOT NULL DEFAULT 0 | 同级排序 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**唯一**：根下 `name` 唯一（部分索引 `parent_id IS NULL`）；同一父下子节点 `name` 唯一（`parent_id IS NOT NULL`）。

**索引**：`parent_id`、`(parent_id, sort_order)`。

**RLS**：已启用；`anon`/`authenticated` 全表 CRUD 放行（与素材表开发策略一致）。

---

## 6. tb_media_asset - 媒体文件素材

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | uuid | PK | `gen_random_uuid()` |
| md5 | text | UNIQUE NOT NULL | 文件指纹展示 |
| file_name | text | NOT NULL | 文件名 |
| file_size_bytes | bigint | NOT NULL | 字节数（侧栏大小滑块与列表展示换算） |
| file_format | text | NOT NULL | 扩展名小写（如 jpeg、mp4） |
| storage_url | text | | 存储服务 `/api/storage/upload` 返回的可访问 URL |
| asset_type | text | NOT NULL | 业务类型（侧栏类型筛选、列表「类型」列；如图纸、巡检照片） |
| scene | text | NOT NULL | 场景（道路、桥梁、隧道等） |
| source | text | | 拍摄/来源 |
| group_id | uuid | FK → `tb_media_asset_group` `ON DELETE SET NULL` | 树形分组 |
| point_id | text | | 关联监控点位 ID（侧栏点位筛选） |
| tags | text[] | DEFAULT '{}' | 标签数组（用于业务标记，不用于侧栏筛选） |
| edge_recognition | text | CHECK none/face/vehicle | 边缘识别类型（侧栏边缘筛选：空/人脸/车辆） |
| ai_caption_status | text | CHECK pending/completed | AI 智能描述状态（侧栏智能描述筛选：未存描述/已存描述） |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**索引**：`asset_type`、`scene`、`file_format`、`group_id`、`point_id`、`edge_recognition`、`created_at DESC`。

**RLS**：已启用；`anon`/`authenticated` 对全表 CRUD 放行（与前端 anon key 开发联调一致；生产环境应按账号收敛策略）。

---

## 6.1 algo_models - YOLO 模型管理

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | uuid | PK | `gen_random_uuid()` |
| name | text | NOT NULL | 模型显示名称 |
| model_type | text | NOT NULL | 模型类型：detection/segmentation/classification/pose |
| loaded | boolean | NOT NULL DEFAULT false | 是否已加载到推理服务器 |
| device | text | | 推理设备：cpu/cuda |
| use_half | boolean | DEFAULT false | 是否使用半精度 |
| conf_threshold | numeric | | 置信度阈值 |
| iou_threshold | numeric | | IoU 阈值 |
| imgsz | integer | | 输入图像尺寸 |
| batch_size | integer | | 批处理大小 |
| max_det | integer | | 最大检测数 |
| retina_masks | boolean | | 是否使用高分辨率掩码 |
| model_path | text | | 模型权重文件 URL（MinIO） |
| classes | text[] | DEFAULT '{}' | 检测类别列表 |
| config_json | jsonb | | 扩展配置：version/scale/task/hardware/dataset/map_50/map_50_95/readme/uploaded_files/training_params |
| last_synced_at | timestamptz | DEFAULT now() | 最后同步时间 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**`config_json` 结构**：
```json
{
  "version": "26",
  "scale": "s",
  "task": "detect",
  "hardware": "best",
  "dataset": "COCO",
  "map_50": 94.20,
  "map_50_95": 69.58,
  "opset_version": 11,
  "precision": 0.92,
  "recall": 0.91,
  "training_params": {
    "epochs": 150,
    "batch": 16,
    "optimizer": "SGD",
    "lr0": 0.01
  },
  "readme": "# YOLOv26s\n\n本模型用于...",
  "uploaded_files": {
    "model_file": "http://minio.../best.pt",
    "args_yaml": "http://minio.../args.yaml",
    "info_json": "http://minio.../info.json",
    "results_csv": "http://minio.../results.csv",
    "BoxPR_curve.png": "http://minio.../BoxPR.png"
  }
}
```

---

## 6.2 tb_transform_model - Transform 模型

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | uuid | PK | `gen_random_uuid()` |
| model_id | text | UNIQUE NOT NULL | 业务模型 ID（如 integrity-vl-instruct-8B） |
| model_name | text | NOT NULL | 展示名称 |
| task_type | text | NOT NULL | 任务类型：vl / ocr / text / scan / pdf 等 |
| param_scale | text | NOT NULL | 参数规模（如 8B、32B） |
| functions | text[] | DEFAULT '{}' | 模型功能标签（如图像描述、视觉理解） |
| base_model | text | NOT NULL | 基础模型名 |
| architecture | text | NOT NULL | 框架（Pytorch、TensorFlow 等） |
| status | text | CHECK enabled/offline/pending | 启用 / 下线 / 待定 |
| quantize_precision | text | CHECK 4bit/8bit/16bit | 量化精度 |
| deployment_ip | text | NOT NULL DEFAULT '' | 部署节点 IP |
| file_size_mb | integer | ≥0 | 文件大小（MB），侧栏区间筛选 |
| content | text | | 描述或路径 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**索引**：`status`、`task_type`、`param_scale`、`quantize_precision`、`deployment_ip`、`created_at DESC`。

**RLS**：已启用；`anon`/`authenticated` 对全表 CRUD 放行（与前端 anon key 开发联调一致）。

---

## 7. tb_inference_server - 推理服务器

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | uuid | PK | `gen_random_uuid()` |
| machine_code_id | text | UNIQUE NOT NULL | 机码 ID（如 JK0000001） |
| server_name | text | NOT NULL | 服务器名称 |
| status | text | CHECK running/paused/failed | 运行态 |
| deploy_type | text | CHECK local/cloud/edge | 部署类型 |
| gpu_model | text | CHECK A100/H100/RTX6000/B200 | GPU 型号 |
| gpu_count | smallint | 1–16 | GPU 数量 |
| system_disk_gib | integer | ≥1 | 系统盘容量 (GiB) |
| data_disk_label | text | NOT NULL | 数据盘展示文案（如 2 TiB） |
| internal_ip | text | NOT NULL | 内网 IP |
| os_image | text | CHECK kylin/ubuntu | 系统镜像 |
| container_stack | text | CHECK pytorch/vllm/ollama | 容器推理栈 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |
| updated_at | timestamptz | DEFAULT now() | 更新时间 |

**索引**：`status`、`deploy_type`、`created_at DESC`。

**RLS**：已启用；`anon`/`authenticated` 对全表 CRUD 放行（与前端 anon key 开发联调一致）。

---

## 8. tb_event - 事件记录

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| event_id | varchar | UNIQUE | 事件唯一标识 |
| event_type | integer | | 事件类型编码 |
| point_id | varchar | | 关联点位 |
| description | varchar | | 事件描述 |
| picture_url | varchar | | 截图地址 |
| created_time | timestamptz | DEFAULT now() | 事件发生时间 |

---

## 9. tb_flow_version - 流程版本

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| flow_id | varchar | FK | 关联流程 tab_id |
| version_num | integer | | 版本号 |
| nodes | jsonb | | 节点快照 |
| edges | jsonb | | 连线快照 |
| viewport | jsonb | | 画布视图快照 |
| note | varchar | | 版本说明 |
| creator | varchar | | 创建人 |
| created_at | timestamptz | DEFAULT now() | 创建时间 |

**外键关系**：`flow_id` → `tb_flow.tab_id`

---

## 10. cs_user - 用户

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | PK | 自增主键 |
| username | varchar | UNIQUE | 用户名 |
| display_name | varchar | | 显示名称 |
| password | varchar | | 密码（加密） |
| email | varchar | | 邮箱 |
| phone | varchar | | 手机号 |
| status | smallint | | 账号状态 |
| is_admin | smallint | | 是否管理员 |
| create_time | timestamp | DEFAULT now() | 创建时间 |
| update_time | timestamp | DEFAULT now() | 更新时间 |

---

## 11. workflow_node_configs - 业务编排默认块（块模板）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| node_type | varchar | UNIQUE NOT NULL | 与 PR `node_schemas` / 前端 `node_type` 一致 |
| schema_json | jsonb | | 默认块 JSON（`node_name`、`node_description`、`node_config` 等） |
| group_type | varchar | NOT NULL DEFAULT 'model' | 侧栏分组，与前端 `paletteGroups` 一致：`start` / `logic` / `image` / `model` / `deep` / `position` / `geo` / `read` / `plugin` / `end` |
| updated_at | timestamptz | | 可选 |

**说明**：`GET /api/v1/business-workflows/default-block-configs` 应在每条 value 顶层包含 **`group_type`**（可与表字段同源）。迁移脚本见仓库 `docs/migrations/20260329_workflow_node_configs_group_type.sql`。

---

## 数据关系总结

### 编排流程关系图

```
tb_flow (流程主表)
  ├─→ tb_flow_node (节点表，flow_id FK)
  │     └─→ tb_node_template (模板表，template_id FK)
  └─→ tb_flow_edge (边表，flow_id FK)
```

### 核心外键关系

1. `tb_flow_node.flow_id` → `tb_flow.id` (CASCADE DELETE)
2. `tb_flow_edge.flow_id` → `tb_flow.id` (CASCADE DELETE)
3. `tb_flow_node.template_id` → `tb_node_template.template_id`
4. `tb_flow_version.flow_id` → `tb_flow.tab_id`

**设计优势**：
- ✅ 关系型设计，便于查询和索引
- ✅ 节点和边独立存储，支持批量操作
- ✅ 级联删除确保数据一致性
- ✅ 节点模板可复用，便于维护

---

## 常用查询示例

### 查询流程及其节点

```sql
-- 查询流程及节点数量
SELECT 
  f.id, f.name, f.status,
  COUNT(DISTINCT n.id) as node_count,
  COUNT(DISTINCT e.id) as edge_count
FROM tb_flow f
LEFT JOIN tb_flow_node n ON n.flow_id = f.id
LEFT JOIN tb_flow_edge e ON e.flow_id = f.id
GROUP BY f.id, f.name, f.status
ORDER BY f.updated_at DESC;
```

### 查询单个流程的完整数据

```sql
-- 查询流程信息
SELECT * FROM tb_flow WHERE id = 5;

-- 查询流程的所有节点
SELECT node_id, node_type, label, position_x, position_y, config
FROM tb_flow_node
WHERE flow_id = 5
ORDER BY created_at;

-- 查询流程的所有连线
SELECT edge_id, source_node_id, target_node_id, source_handle
FROM tb_flow_edge
WHERE flow_id = 5
ORDER BY created_at;
```

### 插入流程数据

```sql
-- 1. 创建流程
INSERT INTO tb_flow (tab_id, name, status, environment)
VALUES ('flow-001', '测试流程', 'draft', 'testing')
RETURNING id;

-- 2. 添加节点（假设 flow_id = 5）
INSERT INTO tb_flow_node (
  flow_id, node_id, node_type, label, 
  position_x, position_y, template_id, config
)
VALUES 
  (5, 'n100', 'camera', '摄像头', 100, 100, 'tpl_camera', '{"fps": 25}'::jsonb),
  (5, 'n101', 'model', '检测模型', 300, 100, 'tpl_model', '{"confidence": 0.7}'::jsonb)
RETURNING id, node_id;

-- 3. 添加连线
INSERT INTO tb_flow_edge (
  flow_id, edge_id, source_node_id, target_node_id
)
VALUES (5, 'xy-edge__n100-n101', 'n100', 'n101')
RETURNING id, edge_id;
```

### 删除流程

```sql
-- 删除流程（节点和边会自动级联删除）
DELETE FROM tb_flow WHERE id = 5;
```

---

## 查看表结构

```sql
-- 查看所有表
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 查看表字段
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'tb_flow'
ORDER BY ordinal_position;

-- 查看外键关系
SELECT 
  tc.table_name, 
  kcu.column_name, 
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_schema = 'public'
ORDER BY tc.table_name;
```
