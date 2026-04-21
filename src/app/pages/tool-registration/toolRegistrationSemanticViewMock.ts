/** 视图（Semantic View）页 Mock — 对齐 Figma 2709:47523 */

export type SemanticTreeMeasure = {
  id: string
  icon: 'hash' | 'type' | 'clock' | 'type2'
  label: string
  /** 选中字段等高亮 */
  active?: boolean
  meta?: string
}

export type SemanticTreeDataset = {
  id: string
  name: string
  defaultOpen?: boolean
  views: {
    id: string
    name: string
    badge?: string
    defaultOpen?: boolean
    active?: boolean
    measures: SemanticTreeMeasure[]
  }[]
}

export const SEMANTIC_TREE: SemanticTreeDataset[] = [
  {
    id: 'ds-maint',
    name: '养护决策数据集',
    defaultOpen: true,
    views: [
      {
        id: 'view-maint-plan',
        name: '养护方案 of semantic view',
        badge: '3',
        defaultOpen: true,
        active: true,
        measures: [
          { id: 'm1', icon: 'hash', label: '数字类型' },
          { id: 'm2', icon: 'type', label: '文本类型' },
          { id: 'm3', icon: 'clock', label: '创建时间', meta: '原值' },
          { id: 'm4', icon: 'type2', label: '选中字段', active: true },
        ],
      },
    ],
  },
  {
    id: 'ds-road',
    name: '路面决策数据集',
    defaultOpen: false,
    views: [
      {
        id: 'view-road-1',
        name: '路面指标视图',
        measures: [],
      },
    ],
  },
  {
    id: 'ds-test',
    name: '测试数据集',
    defaultOpen: false,
    views: [
      {
        id: 'view-test-1',
        name: '测试语义视图',
        measures: [],
      },
    ],
  },
]

export type QueryResultRow = {
  idx: string
  num: string
  text: string
  time: string
  yearBucket: string
  other: string
}

/** 元数据 Tab — 对齐 Figma 2716:51705 */
export type SemanticViewLinkedAgent = {
  id: string
  name: string
}

export type SemanticViewMeta = {
  viewName: string
  viewNameHint: string
  viewDescription: string
  viewDescriptionHint: string
  linkedAgents: SemanticViewLinkedAgent[]
}

export const SEMANTIC_VIEW_META: SemanticViewMeta = {
  viewName: '养护决策数据集',
  viewNameHint: '用于企业智能体快速检索',
  viewDescription: '用于养护决策相关数据查询',
  viewDescriptionHint: '用于企业智能体判别是否使用该视图进行查询',
  linkedAgents: [
    { id: 'a1', name: '工程部门养护查询智能体' },
    { id: 'a2', name: '养护部门养护查询智能体' },
    { id: 'a3', name: '管理部门养护查询智能体' },
    { id: 'a4', name: '技术部门养护查询智能体' },
  ],
}

/** 图表配置 Tab 折线图示例（时间与营收数值，仅前端预览） */
export type SemanticChartLinePoint = { t: string; revenue: number }

export const SEMANTIC_CHART_LINE_DATA: SemanticChartLinePoint[] = [
  { t: '2018-04', revenue: 1200000 },
  { t: '2019-04', revenue: 1800000 },
  { t: '2020-04', revenue: 2400000 },
  { t: '2021-04', revenue: 3100000 },
  { t: '2022-04', revenue: 4100000 },
  { t: '2023-04', revenue: 5200000 },
  { t: '2024-04', revenue: 6400000 },
  { t: '2025-04', revenue: 7200000 },
]

export const QUERY_PREVIEW_ROWS: QueryResultRow[] = [
  { idx: '1', num: '这是字段值', text: '这是字段值', time: '2026', yearBucket: '11 月前', other: '' },
  { idx: '2', num: '这是字段值', text: '.integrity/skills', time: '2026', yearBucket: '10 月前', other: '' },
  { idx: '1', num: '这是字段值', text: '这是字段值', time: '2026', yearBucket: '9 月前', other: '' },
  { idx: '2', num: '这是字段值', text: 'chart2', time: '2025', yearBucket: '8 月前', other: '' },
  { idx: '1', num: '这是字段值', text: '这是字段值', time: '2025', yearBucket: '7 月前', other: '' },
  { idx: '2', num: '这是字段值', text: '这是字段值', time: '2025', yearBucket: '6 月前', other: '' },
]
