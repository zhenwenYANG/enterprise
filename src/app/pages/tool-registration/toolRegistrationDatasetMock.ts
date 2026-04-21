/** 工具注册 · 数据（Dataset）列表 Mock — 对齐 Figma 2616:40330 */

export type DatasetDeployStatus = 'running' | 'deleted' | 'not_deployed'

export type DatasetListItem = {
  id: string
  name: string
  description: string
  status: DatasetDeployStatus
  statusLabel: string
}

export const DATASET_LIST: DatasetListItem[] = [
  {
    id: 'ds-maint-1',
    name: '养护决策数据集',
    description: '用于养护决策相关数据查询',
    status: 'running',
    statusLabel: '运行中',
  },
  {
    id: 'ds-road',
    name: '道路决策数据集',
    description: 'Line 2',
    status: 'deleted',
    statusLabel: '已删除',
  },
  {
    id: 'ds-test',
    name: '功能测试数据集',
    description: 'Line 2',
    status: 'not_deployed',
    statusLabel: '未部署',
  },
  {
    id: 'ds-maint-2',
    name: '养护决策数据集',
    description: 'Line 2',
    status: 'not_deployed',
    statusLabel: '未部署',
  },
]
