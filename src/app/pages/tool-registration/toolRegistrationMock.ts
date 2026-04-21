/** 工具注册 · 技能列表 Mock（企业 / 系统 / 外部） */

export type ToolRegistrationTab = 'enterprise' | 'system' | 'external'

export type ToolRow = {
  id: string
  name: string
  description: string
  path: string
  enabled: boolean
  lastCommit: string
  updatedAgo: string
  /** 系统内置技能：只允许查看，不可切换启用（对应设计稿说明） */
  toggleLocked: boolean
}

const SKILL_NAMES = [
  'obsidiant',
  'creat_pdf',
  'convert_pdf_to_md',
  'export_md_to_html',
  'import_csv_data',
  'sync_with_onedrive',
  'fetch_weather_data',
  'generate_pdf_report',
  'schedule_email_reminders',
  'translate_text_bulk',
  'compress_images_batch',
  'sync_dropbox_files',
  'merge_pdf_documents',
  'split_pdf_pages',
  'annotate_pdf_files',
  'export_to_excel',
  'import_from_json',
  'backup_database',
  'restore_from_backup',
  'validate_user_input',
  'sanitize_html_content',
  'dark_mode_toggle',
  'daily_reminder_setup',
  'sync_google_calendar',
  'export_to_markdown',
  'auto_format_code',
  'generate_mindmap',
  'voice_note_recorder',
  'image_to_text_ocr',
] as const

const COMMIT_MSGS = [
  'initial commit',
  'added user authentication',
  'implemented dark mode',
  'fixed login bug',
  'updated dependencies',
  'improved UI responsiveness',
  'added password reset feature',
  'refactored codebase for clarity',
  'optimized image loading',
  'introduced multi-language support',
  'added analytics tracking',
  'fixed navbar alignment issue',
  'enhanced security measures',
  'streamlined API endpoints',
  'added unit tests',
  'improved error handling',
  'updated documentation',
  'fixed memory leak',
  'added caching layer',
  'reduced bundle size',
  'added dark mode toggle',
  'fixed form validation',
  'improved accessibility',
  'added keyboard shortcuts',
  'optimized database queries',
  'refactored components',
  'fixed timezone bug',
  'added export feature',
] as const

const REL_ENTERPRISE = [
  '12 月前',
  '4 周前',
  '6 日前',
  '3 日前',
  '1 周前',
  '2 周前',
  '8 月前',
  '5 日前',
  '11 月前',
  '9 月前',
  '7 日前',
  '10 月前',
  '2 日前',
  '1 日前',
  '4 月前',
  '3 周前',
  '5 周前',
  '6 周前',
  '14 日前',
  '20 日前',
  '1 月前',
  '2 月前',
  '3 月前',
  '8 周前',
  '9 周前',
  '11 周前',
  '15 日前',
  '18 日前',
  '22 日前',
] as const

/** 系统 Tab：与设计稿一致，首条时间为「数小时前」 */
const REL_SYSTEM = REL_ENTERPRISE.map((t, i) => (i === 0 ? '数小时前' : t)) as readonly string[]

function descriptionForRow(tab: 'enterprise' | 'system', index: number): string {
  if (tab === 'enterprise') {
    return index === 0
      ? '调用的描述信息（企业的技能可以修改，查看明细）'
      : '调用的描述信息'
  }
  return index === 0
    ? '调用的描述信息（系统的技能不可修改，不可查看提示词）'
    : '调用的描述信息'
}

export function buildToolRows(tab: ToolRegistrationTab): ToolRow[] {
  if (tab === 'external') return []

  const path = tab === 'enterprise' ? 'JSGS/skills' : '.integrity/skills'
  const times = tab === 'enterprise' ? REL_ENTERPRISE : REL_SYSTEM
  const toggleLocked = tab === 'system'

  return SKILL_NAMES.map((name, i) => ({
    id: `${tab}-${i}`,
    name,
    description: descriptionForRow(tab, i),
    path,
    enabled: i !== 3,
    lastCommit: COMMIT_MSGS[i % COMMIT_MSGS.length],
    updatedAgo: times[i % times.length],
    toggleLocked,
  }))
}

export function initialEnabledMap(rows: ToolRow[]): Record<string, boolean> {
  return Object.fromEntries(rows.map(r => [r.id, r.enabled]))
}

/** 系统 Tab · 侧栏选中「插件」：Figma 2675:44243 */
const SYSTEM_PLUGINS: readonly {
  id: string
  name: string
  description: string
  enabled: boolean
  lastCommit: string
  updatedAgo: string
}[] = [
  {
    id: 'system-plug-bash',
    name: 'bash',
    description: 'Linux容器命令集',
    enabled: true,
    lastCommit: 'initial commit',
    updatedAgo: '12 月前',
  },
  {
    id: 'system-plug-powershell',
    name: 'powershell',
    description: 'win容器命令集',
    enabled: true,
    lastCommit: 'added user authentication',
    updatedAgo: '11 月前',
  },
  {
    id: 'system-plug-zsh',
    name: 'zsh',
    description: 'mac容器命令集',
    enabled: true,
    lastCommit: 'implemented dark mode',
    updatedAgo: '10 月前',
  },
  {
    id: 'system-plug-websearch',
    name: 'websearch',
    description: '通用网络搜索',
    enabled: false,
    lastCommit: 'fixed login bug',
    updatedAgo: '9 月前',
  },
  {
    id: 'system-plug-file',
    name: 'file operate',
    description: '文件操作包括读写、搜索、编辑',
    enabled: true,
    lastCommit: 'updated dependencies',
    updatedAgo: '8 月前',
  },
  {
    id: 'system-plug-tabfill',
    name: 'tab fill',
    description: 'tab键进行文档补全',
    enabled: true,
    lastCommit: 'updated dependencies',
    updatedAgo: '8 月前',
  },
]

const PLUG_PATH = '.integrity/plugs'

export function buildSystemPluginRows(): ToolRow[] {
  return SYSTEM_PLUGINS.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    path: PLUG_PATH,
    enabled: p.enabled,
    lastCommit: p.lastCommit,
    updatedAgo: p.updatedAgo,
    toggleLocked: false,
  }))
}
