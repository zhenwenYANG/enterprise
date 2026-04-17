import { useEffect, useMemo, useState, type ComponentType } from 'react'
import {
  Anchor,
  BarChart3,
  Box,
  ChevronLeft,
  ChevronRight,
  Database,
  FileCode2,
  GitBranch,
  History,
  ListVideo,
  MoreHorizontal,
  Network,
  Plug,
  Puzzle,
  ScanSearch,
  Search,
  SquareTerminal,
  Tag,
  Wand2,
} from 'lucide-react'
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
import { cn } from '@/app/components/ui/utils'

type DataLayerKey = 'dataset' | 'semanticView' | 'biReport' | 'apiIntegration' | 'queryHistory'
type PreprocessKey = 'indexing'
type RuntimeKey = 'plugs' | 'skills' | 'cli' | 'hooks' | 'mcp' | 'sandbox'

type SkillRow = {
  id: string
  name: string
  description: string
  path: string
  enabled: boolean
  commitMessage: string
  updated: string
}

const DATA_LAYER_OPTIONS: { key: DataLayerKey; label: string; icon: typeof Database }[] = [
  { key: 'dataset', label: '数据（Dataset）', icon: Database },
  { key: 'semanticView', label: '视图（Semantic View）', icon: FileCode2 },
  { key: 'biReport', label: '报表（BI Report）', icon: BarChart3 },
  { key: 'apiIntegration', label: 'API & Integration', icon: Plug },
  { key: 'queryHistory', label: '请求（Query History）', icon: ListVideo },
]

const PREPROCESS_OPTIONS: { key: PreprocessKey; label: string; icon: typeof ScanSearch }[] = [
  { key: 'indexing', label: '索引（Indexing）', icon: ScanSearch },
]

const RUNTIME_OPTIONS: { key: RuntimeKey; label: string; icon: typeof Puzzle }[] = [
  { key: 'plugs', label: '插件（Plugs）', icon: Puzzle },
  { key: 'skills', label: '技能（Skills）', icon: Wand2 },
  { key: 'cli', label: '命令（CLI）', icon: SquareTerminal },
  { key: 'hooks', label: '触发（Hooks）', icon: Anchor },
  { key: 'mcp', label: 'MCP', icon: Network },
  { key: 'sandbox', label: '沙盒（Sandbox）', icon: Box },
]

const MOCK_SKILLS: SkillRow[] = [
  {
    id: '1',
    name: 'obsidiant',
    description: '（企业的技能可以修改，查看明细）调用的描述信息',
    path: 'JSGS/skills',
    enabled: true,
    commitMessage: 'initial commit',
    updated: '12 月前',
  },
  {
    id: '2',
    name: 'creat_pdf',
    description: '调用的描述信息',
    path: 'JSGS/skills',
    enabled: true,
    commitMessage: 'added user authentication',
    updated: '1 月前',
  },
  {
    id: '3',
    name: 'convert_pdf_to_md',
    description: '调用的描述信息',
    path: 'JSGS/skills',
    enabled: true,
    commitMessage: 'fixed login bug',
    updated: '6 日前',
  },
  ...Array.from({ length: 21 }, (_, i) => ({
    id: `m-${i + 4}`,
    name: `skill_${i + 4}`,
    description: '调用的描述信息',
    path: 'JSGS/skills',
    enabled: i % 7 !== 0,
    commitMessage: ['initial commit', 'docs: update readme', 'chore: bump'][i % 3],
    updated: ['数小时前', '4 周前', '1 日前'][i % 3],
  })),
]

type TabKey = 'enterprise' | 'system' | 'external'

function FilterSidebarRow({
  label,
  checked,
  onCheckedChange,
  icon: Icon,
}: {
  label: string
  checked: boolean
  onCheckedChange: (v: boolean) => void
  icon: ComponentType<{ className?: string }>
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg p-1">
      <Checkbox checked={checked} onCheckedChange={v => onCheckedChange(v === true)} />
      <Icon className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
      <span className="text-sm leading-5 text-zinc-900">{label}</span>
    </label>
  )
}

function SidebarGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex w-full flex-col gap-1.5 border-b border-zinc-200 px-3 py-2">
      <p className="text-xs leading-4 text-zinc-400">{title}</p>
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  )
}

function buildPageList(current: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 0) return [1]
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
  }
  const want = new Set<number>([1, 2, 3, totalPages, current, current - 1, current + 1])
  const sorted = [...want].filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const out: (number | 'ellipsis')[] = []
  let prev = 0
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push('ellipsis')
    out.push(p)
    prev = p
  }
  return out
}

export function AgentBuilderPage() {
  const [settingsSearch, setSettingsSearch] = useState('')
  const [dataLayer, setDataLayer] = useState<Set<DataLayerKey>>(new Set())
  const [preprocess, setPreprocess] = useState<Set<PreprocessKey>>(new Set())
  const [runtime, setRuntime] = useState<RuntimeKey>('skills')
  const [tab, setTab] = useState<TabKey>('enterprise')
  const [skillSearch, setSkillSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [rows, setRows] = useState<SkillRow[]>(MOCK_SKILLS)

  const filteredRows = useMemo(() => {
    const q = skillSearch.trim().toLowerCase()
    return rows.filter(r => {
      if (!q) return true
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.path.toLowerCase().includes(q)
      )
    })
  }, [rows, skillSearch])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageSlice = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)
  const pageItems = buildPageList(safePage, totalPages)

  useEffect(() => {
    setPage(1)
  }, [skillSearch])

  useEffect(() => {
    setPage(p => Math.min(p, totalPages))
  }, [totalPages])

  const toggleData = (key: DataLayerKey) => {
    setDataLayer(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const togglePre = (key: PreprocessKey) => {
    setPreprocess(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 bg-white">
      <aside className="flex w-[280px] shrink-0 flex-col overflow-y-auto border-r border-zinc-200 bg-white p-2.5">
        <div className="relative shrink-0 px-1 py-0.5">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="搜索设置"
            value={settingsSearch}
            onChange={e => setSettingsSearch(e.target.value)}
            className="h-9 rounded-lg border-0 bg-zinc-50 pl-9 pr-3 text-sm placeholder:text-zinc-400"
          />
        </div>

        <SidebarGroup title="数据层">
          {DATA_LAYER_OPTIONS.map(({ key, label, icon }) => (
            <FilterSidebarRow
              key={key}
              label={label}
              icon={icon}
              checked={dataLayer.has(key)}
              onCheckedChange={() => toggleData(key)}
            />
          ))}
        </SidebarGroup>

        <SidebarGroup title="预处理">
          {PREPROCESS_OPTIONS.map(({ key, label, icon }) => (
            <FilterSidebarRow
              key={key}
              label={label}
              icon={icon}
              checked={preprocess.has(key)}
              onCheckedChange={() => togglePre(key)}
            />
          ))}
        </SidebarGroup>

        <SidebarGroup title="运行期">
          {RUNTIME_OPTIONS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setRuntime(key)}
              aria-pressed={runtime === key}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-[5px] p-1 text-left transition-colors',
                runtime === key ? 'bg-zinc-200' : 'hover:bg-zinc-50',
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
              <span className="text-sm leading-5 text-zinc-900">{label}</span>
            </button>
          ))}
        </SidebarGroup>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5">
        <div className="flex h-[50px] shrink-0 items-center justify-between gap-2">
          <div className="flex items-center rounded-[10px] bg-zinc-100 p-0.5">
            {(
              [
                { id: 'enterprise' as const, label: '企业' },
                { id: 'system' as const, label: '系统' },
                { id: 'external' as const, label: '外部' },
              ] as const
            ).map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  'rounded-[10px] px-2 py-1 text-sm font-medium leading-5 transition-colors',
                  tab === t.id
                    ? 'border border-zinc-200 bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-900 hover:bg-zinc-50/80',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 sm:gap-2.5">
            <Select defaultValue="main">
              <SelectTrigger className="h-9 w-[106px] min-w-0">
                <GitBranch className="h-4 w-4 shrink-0 text-zinc-500" />
                <SelectValue placeholder="main" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">main</SelectItem>
                <SelectItem value="dev">dev</SelectItem>
              </SelectContent>
            </Select>
            <button
              type="button"
              className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-transparent bg-white px-3 text-sm text-zinc-500"
            >
              <GitBranch className="h-4 w-4" />
              11个分支
            </button>
            <button
              type="button"
              className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-transparent bg-white px-3 text-sm text-zinc-500"
            >
              <Tag className="h-4 w-4" />
              180个标签
            </button>
            <div className="relative w-full min-w-[200px] max-w-[294px] sm:w-[294px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="搜索技能"
                value={skillSearch}
                onChange={e => setSkillSearch(e.target.value)}
                className="h-9 rounded-lg border-zinc-200 bg-white pl-9 pr-3 text-sm placeholder:text-zinc-400"
              />
            </div>
          </div>
        </div>

        <div className="mt-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-200">
          <div className="flex h-[60px] shrink-0 items-center justify-between gap-3 bg-zinc-100 px-5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300" />
              <div className="flex min-w-0 items-center gap-2">
                <Tag className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
                <span className="truncate text-sm leading-5 text-zinc-500">
                  Added recommendation to grill-me skill
                </span>
              </div>
            </div>
            <button
              type="button"
              className="flex h-9 shrink-0 items-center gap-2 rounded-lg bg-white px-3 text-sm text-zinc-500"
            >
              <History className="h-4 w-4" />
              17次提交
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-max min-w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="sticky top-0 z-10 w-8 min-w-[32px] bg-zinc-50 px-2 py-3">
                    <Checkbox aria-label="全选" />
                  </th>
                  <th className="sticky top-0 z-10 min-w-[200px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    名称
                  </th>
                  <th className="sticky top-0 z-10 min-w-[280px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    描述
                  </th>
                  <th className="sticky top-0 z-10 min-w-[140px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    路径
                  </th>
                  <th className="sticky top-0 z-10 w-[120px] min-w-[120px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    启用
                  </th>
                  <th className="sticky top-0 z-10 min-w-[180px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    提交说明
                  </th>
                  <th className="sticky top-0 z-10 min-w-[100px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    更新时间
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {pageSlice.map(row => (
                  <tr key={row.id} className="bg-white hover:bg-zinc-50">
                    <td className="w-8 min-w-[32px] px-2 py-3 align-middle">
                      <Checkbox aria-label={`选择 ${row.name}`} />
                    </td>
                    <td className="px-4 py-3 align-top font-mono text-sm leading-5 text-zinc-500">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 align-top text-sm leading-5 text-zinc-500">
                      {row.description}
                    </td>
                    <td className="px-4 py-3 align-top font-mono text-sm leading-5 text-zinc-500">
                      {row.path}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <Switch
                        checked={row.enabled}
                        onCheckedChange={v => {
                          setRows(prev =>
                            prev.map(r => (r.id === row.id ? { ...r, enabled: v } : r)),
                          )
                        }}
                        aria-label={`${row.name} 启用`}
                      />
                    </td>
                    <td className="px-4 py-3 align-top text-sm leading-5 text-zinc-500">
                      {row.commitMessage}
                    </td>
                    <td className="px-4 py-3 align-top text-sm leading-5 text-zinc-500">
                      {row.updated}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-zinc-200 bg-white p-3 sm:gap-3">
            <div className="flex flex-wrap items-center gap-0">
              <button
                type="button"
                aria-label="上一页"
                disabled={safePage <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors',
                  'hover:bg-zinc-50 hover:text-zinc-900',
                  'focus-visible:ring-2 focus-visible:ring-zinc-400/60 focus-visible:outline-none',
                  'disabled:pointer-events-none disabled:opacity-50',
                )}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="下一页"
                disabled={safePage >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors',
                  'hover:bg-zinc-50 hover:text-zinc-900',
                  'focus-visible:ring-2 focus-visible:ring-zinc-400/60 focus-visible:outline-none',
                  'disabled:pointer-events-none disabled:opacity-50',
                )}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {pageItems.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`e-${idx}`}
                    className="inline-flex h-9 min-w-9 items-center justify-center text-zinc-500"
                    aria-hidden
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPage(item)}
                    className={cn(
                      'inline-flex min-h-9 min-w-[34px] items-center justify-center rounded-lg px-2 text-sm',
                      item === safePage
                        ? 'font-medium text-zinc-900'
                        : 'text-zinc-600 hover:bg-zinc-50',
                    )}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>

            <p className="text-sm leading-5 text-zinc-500">
              共计 {total} 行数据，每页
            </p>
            <Select
              value={String(pageSize)}
              onValueChange={v => {
                const next = Number(v)
                setPageSize(next)
                setPage(1)
              }}
            >
              <SelectTrigger
                size="sm"
                className="h-8 w-[72px] shrink-0 rounded-lg border-zinc-200 bg-white px-2 text-sm text-zinc-700 shadow-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="30">30</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}
