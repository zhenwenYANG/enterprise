/** 报表（BI Report）列表 — 对齐 Figma 2715:50620 / 2718:55473 */

export type BiReportRow = {
  id: string
  name: string
  description: string
  ownerName: string
  ownerInitial: string
  workspaceLabel: string
  workspaceDept: 'engineering' | 'maintenance' | 'management' | 'tech'
  sharedCount: number
  publishedAt: string
  modifiedAt: string
}

const DEPT_BADGE: Record<BiReportRow['workspaceDept'], string> = {
  engineering: '工程部',
  maintenance: '养护部',
  management: '管理部',
  tech: '技术部',
}

function row(
  id: string,
  name: string,
  description: string,
  ownerName: string,
  ownerInitial: string,
  workspaceLabel: string,
  workspaceDept: BiReportRow['workspaceDept'],
  sharedCount: number,
  publishedAt: string,
  modifiedAt: string,
): BiReportRow {
  return {
    id,
    name,
    description,
    ownerName,
    ownerInitial,
    workspaceLabel,
    workspaceDept,
    sharedCount,
    publishedAt,
    modifiedAt,
  }
}

export function badgeTextForDept(dept: BiReportRow['workspaceDept']) {
  return DEPT_BADGE[dept]
}

export const BI_REPORT_ROWS: BiReportRow[] = [
  row(
    'RPT-2025-养护-001',
    '季度路面 PQI 趋势',
    '基于上级语义视图汇总的路面技术状况指标',
    '张工',
    '张',
    '.integrity/AIData/reports/maint',
    'engineering',
    3,
    '2025-03-12 09:20',
    '2025-04-18 14:05',
  ),
  row(
    'RPT-2025-桥梁-014',
    '重点桥梁巡检摘要',
    '与 symbol link 授权目录对齐的可分享报表',
    '李研',
    '李',
    '.integrity/AIData/reports/bridge',
    'maintenance',
    5,
    '2025-02-28 16:40',
    '2025-04-01 10:22',
  ),
  row(
    'RPT-2024-决策-088',
    '养护投资决策看板',
    '部门可见范围由智能体描述与文件夹绑定共同约束',
    '王管',
    '王',
    '.integrity/AIData/decision',
    'management',
    2,
    '2024-11-06 11:15',
    '2025-03-20 09:30',
  ),
  row(
    'RPT-2025-技术-003',
    '隧道健康度对比',
    '从语义模型生成的组合报表',
    '赵技',
    '赵',
    '.integrity/AIData/tunnel',
    'tech',
    4,
    '2025-01-19 08:00',
    '2025-04-12 17:48',
  ),
  ...Array.from({ length: 20 }, (_, i) =>
    row(
      `RPT-MOCK-${String(i + 1).padStart(3, '0')}`,
      `示例报表 ${i + 1}`,
      '由视图生成后组合，symbol link 至共享目录',
      '用户',
      '用',
      '.integrity/AIData/shared',
      ['engineering', 'maintenance', 'management', 'tech'][i % 4] as BiReportRow['workspaceDept'],
      (i % 4) + 1,
      '2025-03-01 12:00',
      '2025-04-15 09:00',
    ),
  ),
]

export function getBiReportById(id: string): BiReportRow | undefined {
  return BI_REPORT_ROWS.find(r => r.id === id)
}
