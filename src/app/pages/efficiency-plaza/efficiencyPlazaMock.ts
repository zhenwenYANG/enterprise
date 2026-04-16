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

export type EfficiencyPlazaAppRow = {
  appId: string
  appName: string
  /** 面包屑右侧展示，对齐设计稿路径风格 */
  appSlug: string
  description: string
  owner: string
  ownerId: string
  workspace: WorkspaceScope
  status: AppStatus
  publishedAt: string
  updatedAt: string
}

export const EFFICIENCY_PLAZA_MOCK_ROWS: EfficiencyPlazaAppRow[] = Array.from({ length: 22 }, (_, i) => {
  const owner = OWNER_OPTIONS[i % OWNER_OPTIONS.length]
  return {
    appId: `app-${String(i + 1).padStart(5, '0')}`,
    appName: `提效应用 ${i + 1}`,
    appSlug: APP_SLUGS[i % APP_SLUGS.length],
    description: '面向业务场景的快捷应用与流程编排入口。',
    owner: owner.label,
    ownerId: owner.id,
    workspace: WORKSPACE_OPTIONS[i % WORKSPACE_OPTIONS.length],
    status: APP_STATUS_OPTIONS[i % APP_STATUS_OPTIONS.length],
    publishedAt: '2026-02-10 09:30',
    updatedAt: '2026-04-01 16:45',
  }
})

export function getEfficiencyPlazaAppById(appId: string): EfficiencyPlazaAppRow | undefined {
  const decoded = decodeURIComponent(appId)
  return EFFICIENCY_PLAZA_MOCK_ROWS.find(r => r.appId === decoded)
}
