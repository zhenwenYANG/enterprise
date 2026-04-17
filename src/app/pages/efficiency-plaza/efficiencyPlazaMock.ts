export const OWNER_OPTIONS = [
  { id: 'o1', label: '杨晋磊（研发部）' },
  { id: 'o2', label: '杨振文（研发部）' },
  { id: 'o3', label: '赵敏（研发部）' },
  { id: 'o4', label: '顾杰' },
  { id: 'o5', label: '杨正文' },
] as const

export const APP_STATUS_OPTIONS = ['启用', '下线', 'pending'] as const
export type AppStatus = (typeof APP_STATUS_OPTIONS)[number]

export const WORKSPACE_OPTIONS = ['默认工作区', '分组1', '分组2'] as const
export type WorkspaceScope = (typeof WORKSPACE_OPTIONS)[number]

const APP_SLUGS = [
  'yangjinlei/price_tool_html',
  'dev/demo_app',
  'lab/prototype',
  'team/shared_ui',
  'ops/monitor_tool',
] as const

/** 列表描述文案轮换，贴近设计稿多行内容 */
const DESCRIPTION_POOL = [
  '面向业务场景的快捷应用与流程编排入口。',
  '报价单生成、审批与导出一体化流程。',
  '对接内部知识库的智能问答与摘要。',
  '工单分派、进度跟踪与 SLA 提醒。',
  '报表订阅、定时推送与多维筛选。',
  '表单采集、校验规则与数据落库。',
  '审批流配置、抄送与节点超时处理。',
  '合同比对、关键字段抽取与归档。',
  '客户画像标签、触达策略与效果回流。',
  '设备巡检计划、异常上报与闭环跟踪。',
] as const

const WORKSPACE_MEMBER_POOLS: readonly (readonly string[])[] = [
  ['甲', '乙', '丙'],
  ['A', 'B', 'C'],
  ['张', '李'],
  ['王', '赵'],
  ['刘', '陈', '周'],
]

function initialsFromOwnerLabel(label: string): string {
  const cn = label.match(/[\u4e00-\u9fa5]/g)
  if (cn && cn.length >= 2) return `${cn[0]}${cn[1]}`
  if (cn?.length === 1) return `${cn[0]}·`
  const t = label.replace(/[（）\s]/g, '')
  return t.slice(0, 2) || '—'
}

function formatMockDate(baseDay: number, hour: number, minute: number): string {
  const m = String((baseDay % 12) + 1).padStart(2, '0')
  const d = String((baseDay % 27) + 1).padStart(2, '0')
  const h = String(hour).padStart(2, '0')
  const min = String(minute).padStart(2, '0')
  return `2026-${m}-${d} ${h}:${min}`
}

export type EfficiencyPlazaAppRow = {
  appId: string
  appName: string
  /** 面包屑右侧展示，对齐设计稿路径风格 */
  appSlug: string
  description: string
  owner: string
  ownerId: string
  /** 所有者列头像缩略字（Figma Avatar） */
  ownerInitials: string
  workspace: WorkspaceScope
  /** 工作区列成员头像叠放（Figma Avatar Stack） */
  workspaceMembers: readonly string[]
  status: AppStatus
  publishedAt: string
  updatedAt: string
}

export const EFFICIENCY_PLAZA_MOCK_ROWS: EfficiencyPlazaAppRow[] = Array.from({ length: 30 }, (_, i) => {
  const owner = OWNER_OPTIONS[i % OWNER_OPTIONS.length]
  const day = 10 + (i % 20)
  const pubH = 8 + (i % 10)
  const pubM = (i * 7) % 60
  const updH = 14 + (i % 8)
  const updM = (i * 11) % 60

  return {
    appId: `app-${String(i + 1).padStart(5, '0')}`,
    appName: `提效应用 ${i + 1}`,
    appSlug: APP_SLUGS[i % APP_SLUGS.length],
    description: DESCRIPTION_POOL[i % DESCRIPTION_POOL.length],
    owner: owner.label,
    ownerId: owner.id,
    ownerInitials: initialsFromOwnerLabel(owner.label),
    workspace: WORKSPACE_OPTIONS[i % WORKSPACE_OPTIONS.length],
    workspaceMembers: WORKSPACE_MEMBER_POOLS[i % WORKSPACE_MEMBER_POOLS.length],
    status: APP_STATUS_OPTIONS[i % APP_STATUS_OPTIONS.length],
    publishedAt: formatMockDate(day, pubH, pubM),
    updatedAt: formatMockDate(day + 3, updH, updM),
  }
})

export function getEfficiencyPlazaAppById(appId: string): EfficiencyPlazaAppRow | undefined {
  const decoded = decodeURIComponent(appId)
  return EFFICIENCY_PLAZA_MOCK_ROWS.find(r => r.appId === decoded)
}
