import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronDown, Search, Table2, Target } from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/app/components/ui/collapsible'
import { Input } from '@/app/components/ui/input'
import { cn } from '@/app/components/ui/utils'
import { MOCK_ROWS, type EfficiencyEvaluationRow as Row } from './efficiencyEvaluationMock'

type FilterTab = 'dataset' | 'strategy'

const STATUS_FILTERS = [
  { id: 'draft', label: '草稿（50）' },
  { id: 'running', label: '评估中（50）' },
  { id: 'done', label: '完成（50）' },
] as const

const STRATEGY_FILTERS = [
  { id: 'model', label: '模型能力' },
  { id: 'agent', label: '智能体' },
  { id: 'endpoint', label: '端点评级' },
] as const

const STATUS_LABEL_TO_ID: Record<string, (typeof STATUS_FILTERS)[number]['id']> = {
  草稿: 'draft',
  评估中: 'running',
  完成: 'done',
}

const STRATEGY_LABEL_TO_ID: Record<string, (typeof STRATEGY_FILTERS)[number]['id']> = {
  模型能力: 'model',
  智能体: 'agent',
  端点评级: 'endpoint',
}

/** 模糊匹配：子序列匹配（query 字符按顺序出现在文本中）或包含匹配 */
function fuzzyMatch(text: string, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const t = text.toLowerCase()
  if (t.includes(q)) return true
  let qi = 0
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++
  }
  return qi === q.length
}

function rowMatchesSearch(row: Row, query: string, tab: FilterTab): boolean {
  const q = query.trim()
  if (!q) return true
  if (tab === 'dataset') {
    const blob = [row.id, row.name, row.desc, row.owner, row.status].join('\u0000')
    return fuzzyMatch(blob, q)
  }
  const blob = [row.strategy, row.name, row.id, row.desc].join('\u0000')
  return fuzzyMatch(blob, q)
}

function rowMatchesCheckboxFilters(
  row: Row,
  statusSelected: Set<string>,
  strategySelected: Set<string>,
): boolean {
  if (statusSelected.size > 0) {
    const sid = STATUS_LABEL_TO_ID[row.status]
    if (!sid || !statusSelected.has(sid)) return false
  }
  if (strategySelected.size > 0) {
    const tid = STRATEGY_LABEL_TO_ID[row.strategy]
    if (!tid || !strategySelected.has(tid)) return false
  }
  return true
}

function EvaluationFilterSidebar({
  tab,
  onTabChange,
  searchQuery,
  onSearchQueryChange,
  statusSelected,
  onStatusToggle,
  strategySelected,
  onStrategyToggle,
  statusOpen,
  onStatusOpenChange,
  strategyOpen,
  onStrategyOpenChange,
  onClearFilters,
}: {
  tab: FilterTab
  onTabChange: (t: FilterTab) => void
  searchQuery: string
  onSearchQueryChange: (q: string) => void
  statusSelected: Set<string>
  onStatusToggle: (id: string) => void
  strategySelected: Set<string>
  onStrategyToggle: (id: string) => void
  statusOpen: boolean
  onStatusOpenChange: (o: boolean) => void
  strategyOpen: boolean
  onStrategyOpenChange: (o: boolean) => void
  onClearFilters: () => void
}) {
  const searchPlaceholder = tab === 'dataset' ? '搜索评估数集…' : '搜索评估策略…'

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-zinc-200 bg-white p-2.5">
      <div className="flex w-full gap-0 rounded-[10px] bg-zinc-100 p-[3px]">
        <button
          type="button"
          onClick={() => onTabChange('dataset')}
          className={cn(
            'flex min-h-[29px] flex-1 items-center justify-center gap-1.5 rounded-[10px] px-2 py-1 text-sm transition-colors',
            tab === 'dataset' ? 'bg-white text-zinc-900' : 'text-zinc-900 hover:bg-white/70',
          )}
        >
          <Table2 className="h-5 w-5 shrink-0 text-zinc-600" />
          <span className="whitespace-nowrap">评估数集</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('strategy')}
          className={cn(
            'flex min-h-[29px] flex-1 items-center justify-center gap-1.5 rounded-[10px] px-2 py-1 text-sm transition-colors',
            tab === 'strategy' ? 'bg-white text-zinc-900' : 'text-zinc-900 hover:bg-white/70',
          )}
        >
          <Target className="h-5 w-5 shrink-0 text-zinc-600" />
          <span className="whitespace-nowrap">评估策略</span>
        </button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          value={searchQuery}
          onChange={e => onSearchQueryChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-9 rounded-lg border border-zinc-200 bg-white pl-9 text-sm placeholder:text-zinc-400 focus-visible:border-zinc-900 focus-visible:ring-zinc-900/20"
          aria-label={searchPlaceholder}
        />
      </div>

      <Collapsible open={statusOpen} onOpenChange={onStatusOpenChange} className="w-full border-b border-zinc-200">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
          <span className="text-xs font-semibold text-zinc-800">状态</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-3 pb-2 data-[state=closed]:animate-none">
          <div className="space-y-2 pt-1">
            {STATUS_FILTERS.map(({ id, label }) => (
              <label key={id} className="flex h-6 cursor-pointer items-center gap-3">
                <Checkbox
                  id={`st-${id}`}
                  checked={statusSelected.has(id)}
                  onCheckedChange={() => onStatusToggle(id)}
                />
                <span className="text-sm font-normal leading-5 text-zinc-500">{label}</span>
              </label>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible open={strategyOpen} onOpenChange={onStrategyOpenChange} className="w-full border-b border-zinc-200">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
          <span className="text-xs font-semibold text-zinc-800">策略</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-3 pb-2 data-[state=closed]:animate-none">
          <div className="space-y-2 pt-1">
            {STRATEGY_FILTERS.map(({ id, label }) => (
              <label key={id} className="flex h-6 cursor-pointer items-center gap-3">
                <Checkbox
                  id={`str-${id}`}
                  checked={strategySelected.has(id)}
                  onCheckedChange={() => onStrategyToggle(id)}
                />
                <span className="text-sm font-normal leading-5 text-zinc-500">{label}</span>
              </label>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <div className="space-y-2 px-3 py-2">
        <button type="button" className="block w-full text-left text-sm text-zinc-900 hover:underline">
          创建评估
        </button>
        <button
          type="button"
          onClick={onClearFilters}
          className="block w-full text-left text-sm text-zinc-900 hover:underline"
        >
          清空条件
        </button>
        <button type="button" className="block w-full text-left text-sm text-zinc-900 hover:underline">
          自定义列
        </button>
      </div>
    </aside>
  )
}

function OwnerAvatar({ seed }: { seed: string }) {
  const letter = seed.slice(-1)
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700">
      {letter}
    </div>
  )
}

export function EfficiencyEvaluationPage() {
  const [filterTab, setFilterTab] = useState<FilterTab>('dataset')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusSelected, setStatusSelected] = useState<Set<string>>(() => new Set())
  const [strategySelected, setStrategySelected] = useState<Set<string>>(() => new Set())
  const [statusGroupOpen, setStatusGroupOpen] = useState(true)
  const [strategyGroupOpen, setStrategyGroupOpen] = useState(true)
  const [page, setPage] = useState(1)
  const pageSize = 10
  const navigate = useNavigate()

  const toggleStatus = (id: string) => {
    setStatusSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleStrategy = (id: string) => {
    setStrategySelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const clearFilters = () => {
    setSearchQuery('')
    setStatusSelected(new Set())
    setStrategySelected(new Set())
  }

  const filteredRows = useMemo(() => {
    return MOCK_ROWS.filter(
      row =>
        rowMatchesCheckboxFilters(row, statusSelected, strategySelected) &&
        rowMatchesSearch(row, searchQuery, filterTab),
    )
  }, [filterTab, searchQuery, statusSelected, strategySelected])

  useEffect(() => {
    setPage(1)
  }, [filterTab, searchQuery, statusSelected, strategySelected])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const pageRows = filteredRows.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full bg-white">
      <EvaluationFilterSidebar
        tab={filterTab}
        onTabChange={setFilterTab}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        statusSelected={statusSelected}
        onStatusToggle={toggleStatus}
        strategySelected={strategySelected}
        onStrategyToggle={toggleStrategy}
        statusOpen={statusGroupOpen}
        onStatusOpenChange={setStatusGroupOpen}
        strategyOpen={strategyGroupOpen}
        onStrategyOpenChange={setStrategyGroupOpen}
        onClearFilters={clearFilters}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5">
        <div className="min-h-0 flex-1 overflow-auto">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="sticky top-0 z-10 w-10 bg-zinc-50 px-2 py-3">
                    <Checkbox aria-label="全选" />
                  </th>
                  <th className="sticky top-0 z-10 w-[240px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    数集ID
                  </th>
                  <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    数集名称
                  </th>
                  <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    评估策略
                  </th>
                  <th className="sticky top-0 z-10 min-w-[280px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    数集描述
                  </th>
                  <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    所有者
                  </th>
                  <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    创建时间
                  </th>
                  <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                    状态
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {pageRows.map(row => (
                  <tr
                    key={row.id}
                    className="cursor-pointer bg-white hover:bg-zinc-50"
                    onClick={() => navigate(`/efficiency-evaluation/dataset/${encodeURIComponent(row.id)}`)}
                  >
                    <td className="h-[38px] px-2 py-2 align-middle" onClick={e => e.stopPropagation()}>
                      <Checkbox aria-label={`选择 ${row.id}`} />
                    </td>
                    <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                      {row.id}
                    </td>
                    <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                      {row.name}
                    </td>
                    <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                      {row.strategy}
                    </td>
                    <td className="h-[38px] max-w-[325px] truncate px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                      {row.desc}
                    </td>
                    <td className="h-[38px] px-4 py-3 align-middle">
                      <div className="flex items-center gap-2">
                        <OwnerAvatar seed={row.owner} />
                        <span className="text-sm font-normal leading-5 text-zinc-500">{row.owner}</span>
                      </div>
                    </td>
                    <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500 tabular-nums">
                      {row.created}
                    </td>
                    <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 border-t border-zinc-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-500">
            共 {total} 条，第 {page} / {totalPages} 页
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-zinc-200 text-xs text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-zinc-200 text-xs text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
