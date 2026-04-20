import { useMemo, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, GitBranch, History, Search, Tag } from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Input } from '@/app/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { Switch } from '@/app/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { Button } from '@/app/components/ui/button'
import { cn } from '@/app/components/ui/utils'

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
  'updated dependencies',
  'added dark mode toggle',
  'fixed form validation',
  'improved accessibility',
  'added keyboard shortcuts',
  'optimized database queries',
  'refactored components',
  'fixed timezone bug',
  'added export feature',
] as const

const RELATIVE_TIMES = [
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

type ToolRow = {
  id: string
  name: string
  description: string
  path: string
  enabled: boolean
  lastCommit: string
  updatedAgo: string
}

function buildRows(): ToolRow[] {
  return SKILL_NAMES.map((name, i) => ({
    id: `row-${i}`,
    name,
    description:
      i === 0
        ? '调用的描述信息（企业的技能可以修改，查看明细）'
        : '调用的描述信息',
    path: 'JSGS/skills',
    enabled: i !== 3,
    lastCommit: COMMIT_MSGS[i % COMMIT_MSGS.length],
    updatedAgo: RELATIVE_TIMES[i % RELATIVE_TIMES.length],
  }))
}

const DATA_LAYER_KEYS = ['dataset', 'semanticView', 'biReport', 'apiIntegration', 'queryHistory'] as const
const PRE_KEYS = ['indexing'] as const
const RUNTIME_KEYS = ['plugs', 'skills', 'cli', 'hooks', 'mcp', 'sandbox'] as const

function FilterCheckboxRow({ label, checked, onCheckedChange }: { label: string; checked: boolean; onCheckedChange: (v: boolean) => void }) {
  return (
    <label className="flex h-7 cursor-pointer items-center gap-2 rounded px-3 text-sm font-normal text-zinc-500 hover:bg-zinc-50">
      <Checkbox checked={checked} onCheckedChange={v => onCheckedChange(v === true)} className="size-4" />
      <span className="min-w-0 truncate">{label}</span>
    </label>
  )
}

function FilterGroup({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="px-3 py-2 text-xs font-semibold text-zinc-800">{title}</div>
      {children}
    </div>
  )
}

export function ToolRegistrationPage() {
  const rows = useMemo(buildRows, [])
  const [tab, setTab] = useState('enterprise')
  const [branch, setBranch] = useState('main')
  const [search, setSearch] = useState('')
  const [selection, setSelection] = useState<Set<string>>(() => new Set())
  const [enabledById, setEnabledById] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(rows.map(r => [r.id, r.enabled])),
  )

  const [filterData, setFilterData] = useState(() =>
    Object.fromEntries(DATA_LAYER_KEYS.map(k => [k, true])) as Record<(typeof DATA_LAYER_KEYS)[number], boolean>,
  )
  const [filterPre, setFilterPre] = useState<Record<(typeof PRE_KEYS)[number], boolean>>({ indexing: true })
  const [filterRun, setFilterRun] = useState(() =>
    Object.fromEntries(RUNTIME_KEYS.map(k => [k, k === 'skills'])) as Record<(typeof RUNTIME_KEYS)[number], boolean>,
  )

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(r => r.name.toLowerCase().includes(q) || r.description.includes(q))
  }, [rows, search])

  const toggleAllVisible = (checked: boolean) => {
    const next = new Set(selection)
    for (const r of filteredRows) {
      if (checked) next.add(r.id)
      else next.delete(r.id)
    }
    setSelection(next)
  }

  const allVisibleSelected =
    filteredRows.length > 0 && filteredRows.every(r => selection.has(r.id))

  return (
    <div className="flex h-full min-h-0 bg-white">
      <aside className="flex w-[280px] shrink-0 flex-col border-r border-zinc-200 bg-white">
        <div className="p-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input placeholder="搜索设置" className="h-9 rounded-lg border-zinc-200 pl-9 pr-3 text-sm" />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
          <FilterGroup title="数据层">
            <FilterCheckboxRow
              label="数据（Dataset）"
              checked={filterData.dataset}
              onCheckedChange={v => setFilterData(s => ({ ...s, dataset: v }))}
            />
            <FilterCheckboxRow
              label="视图（Semantic View）"
              checked={filterData.semanticView}
              onCheckedChange={v => setFilterData(s => ({ ...s, semanticView: v }))}
            />
            <FilterCheckboxRow
              label="报表（BI Report）"
              checked={filterData.biReport}
              onCheckedChange={v => setFilterData(s => ({ ...s, biReport: v }))}
            />
            <FilterCheckboxRow
              label="API & Integration"
              checked={filterData.apiIntegration}
              onCheckedChange={v => setFilterData(s => ({ ...s, apiIntegration: v }))}
            />
            <FilterCheckboxRow
              label="请求（Query History）"
              checked={filterData.queryHistory}
              onCheckedChange={v => setFilterData(s => ({ ...s, queryHistory: v }))}
            />
          </FilterGroup>
          <FilterGroup title="预处理">
            <FilterCheckboxRow
              label="索引（Indexing）"
              checked={filterPre.indexing}
              onCheckedChange={v => setFilterPre(s => ({ ...s, indexing: v }))}
            />
          </FilterGroup>
          <FilterGroup title="运行期">
            <FilterCheckboxRow
              label="插件（Plugs）"
              checked={filterRun.plugs}
              onCheckedChange={v => setFilterRun(s => ({ ...s, plugs: v }))}
            />
            <FilterCheckboxRow
              label="技能（Skills）"
              checked={filterRun.skills}
              onCheckedChange={v => setFilterRun(s => ({ ...s, skills: v }))}
            />
            <FilterCheckboxRow
              label="命令（CLI）"
              checked={filterRun.cli}
              onCheckedChange={v => setFilterRun(s => ({ ...s, cli: v }))}
            />
            <FilterCheckboxRow
              label="触发（Hooks）"
              checked={filterRun.hooks}
              onCheckedChange={v => setFilterRun(s => ({ ...s, hooks: v }))}
            />
            <FilterCheckboxRow
              label="MCP"
              checked={filterRun.mcp}
              onCheckedChange={v => setFilterRun(s => ({ ...s, mcp: v }))}
            />
            <FilterCheckboxRow
              label="沙盒（Sandbox）"
              checked={filterRun.sandbox}
              onCheckedChange={v => setFilterRun(s => ({ ...s, sandbox: v }))}
            />
          </FilterGroup>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pt-[3px]">
        <div className="flex shrink-0 items-center justify-between gap-3 px-2.5 pb-2.5">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="h-auto gap-0 rounded-[10px] bg-zinc-100 p-[3px]">
              <TabsTrigger
                value="enterprise"
                className={cn(
                  'rounded-[10px] px-2 py-1 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm',
                )}
              >
                企业
              </TabsTrigger>
              <TabsTrigger
                value="system"
                className={cn(
                  'rounded-[10px] px-2 py-1 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm',
                )}
              >
                系统
              </TabsTrigger>
              <TabsTrigger
                value="external"
                className={cn(
                  'rounded-[10px] px-2 py-1 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm',
                )}
              >
                外部
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Select value={branch} onValueChange={setBranch}>
                <SelectTrigger className="h-9 w-[106px] rounded-lg border-zinc-200">
                  <GitBranch className="h-4 w-4 shrink-0 text-zinc-500" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">main</SelectItem>
                  <SelectItem value="dev">dev</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-zinc-500">
                <GitBranch className="h-4 w-4 shrink-0" />
                11个分支
              </div>
              <div className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-zinc-500">
                <Tag className="h-4 w-4 shrink-0" />
                180个标签
              </div>
            </div>
            <div className="relative w-full max-w-[294px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="搜索技能"
                className="h-9 rounded-lg border-zinc-200 pl-9 pr-3 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-200">
            <div className="flex h-[60px] shrink-0 items-center justify-between bg-zinc-50 px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300" aria-hidden />
                <span className="truncate text-sm text-zinc-500">Added recommendation to grill-me skill</span>
              </div>
              <div className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-500">
                <History className="h-4 w-4" />
                17次提交
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[800px] border-collapse">
                <thead className="sticky top-0 z-10 bg-zinc-50">
                  <tr className="border-b border-zinc-200">
                    <th className="h-[38px] w-8 px-2 py-0">
                      <div className="flex items-center justify-center">
                        <Checkbox
                          checked={allVisibleSelected}
                          onCheckedChange={v => toggleAllVisible(v === true)}
                          aria-label="全选"
                          className="size-4"
                        />
                      </div>
                    </th>
                    <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">名称</th>
                    <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">描述</th>
                    <th className="h-[38px] w-48 px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">路径</th>
                    <th className="h-[38px] w-36 px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">启用</th>
                    <th className="h-[38px] min-w-[12rem] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                      最近提交
                    </th>
                    <th className="h-[38px] w-28 px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">更新</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredRows.map(row => (
                    <tr key={row.id} className="bg-white hover:bg-zinc-50">
                      <td className="h-[38px] px-2 py-0">
                        <div className="flex items-center justify-center">
                          <Checkbox
                            checked={selection.has(row.id)}
                            onCheckedChange={v => {
                              setSelection(prev => {
                                const next = new Set(prev)
                                if (v === true) next.add(row.id)
                                else next.delete(row.id)
                                return next
                              })
                            }}
                            className="size-4"
                          />
                        </div>
                      </td>
                      <td className="h-[38px] max-w-[16rem] truncate px-4 py-0 font-mono text-sm leading-5 text-zinc-500">{row.name}</td>
                      <td className="h-[38px] max-w-md px-4 py-0 text-sm leading-5 text-zinc-500">
                        <span className="line-clamp-2">{row.description}</span>
                      </td>
                      <td className="h-[38px] whitespace-nowrap px-4 py-0 text-sm leading-5 text-zinc-500">{row.path}</td>
                      <td className="h-[38px] px-4 py-0">
                        <Switch
                          checked={enabledById[row.id] ?? row.enabled}
                          onCheckedChange={v =>
                            setEnabledById(s => ({
                              ...s,
                              [row.id]: v,
                            }))
                          }
                          className="data-[state=checked]:bg-lime-500"
                        />
                      </td>
                      <td className="h-[38px] max-w-xs truncate px-4 py-0 text-sm leading-5 text-zinc-500">{row.lastCommit}</td>
                      <td className="h-[38px] whitespace-nowrap px-4 py-0 text-sm leading-5 text-zinc-500">{row.updatedAgo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-zinc-200 bg-white p-3">
              <p className="text-xs text-zinc-500">
                共 {filteredRows.length} 条
              </p>
              <div className="flex items-center gap-1">
                <Button type="button" variant="outline" size="icon" className="h-8 w-8 border-zinc-200" disabled aria-label="上一页">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button type="button" variant="outline" size="icon" className="h-8 w-8 border-zinc-200" disabled aria-label="下一页">
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <span className="px-2 text-xs text-zinc-500">1 / 1</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
