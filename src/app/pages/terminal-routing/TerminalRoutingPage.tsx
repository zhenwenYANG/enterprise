import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Input } from '@/app/components/ui/input'
import { Badge } from '@/app/components/ui/badge'
import { Switch } from '@/app/components/ui/switch'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/app/components/ui/sheet'
import { cn } from '@/app/components/ui/utils'
import { TerminalRoutingCallChainCanvas } from './TerminalRoutingCallChainCanvas'
import { TerminalRoutingGlobalConfigSheet } from './TerminalRoutingGlobalConfigSheet'

type RouteStatus = '草稿' | '活跃' | '禁用'
type RouteType = '总是应用' | '意图决策' | '用户@命令'
type RouteScope = '全局配置' | '分组1' | '分组2'

type Row = {
  routeId: string
  type: RouteType
  terminal: string
  agent: string
  description: string
  scope: RouteScope
  workspaceLabel: string
  workspaceMembers: readonly string[]
  status: RouteStatus
}

type TerminalColumnKey =
  | 'routeId'
  | 'type'
  | 'terminal'
  | 'agent'
  | 'description'
  | 'workspace'
  | 'status'

const TERMINAL_COLUMN_LABELS: Record<TerminalColumnKey, string> = {
  routeId: '路由ID',
  type: '类型',
  terminal: '终端',
  agent: '智能体',
  description: '描述',
  workspace: '工作区',
  status: '状态',
}

const TERMINAL_COLUMN_ORDER: TerminalColumnKey[] = [
  'routeId',
  'type',
  'terminal',
  'agent',
  'description',
  'workspace',
  'status',
]

const DEFAULT_TERMINAL_COLUMNS_VISIBLE: Record<TerminalColumnKey, boolean> = {
  routeId: true,
  type: true,
  terminal: true,
  agent: true,
  description: true,
  workspace: true,
  status: true,
}

const sidebarActionBtn =
  'block w-full rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 no-underline transition-colors hover:bg-zinc-50 hover:no-underline'

const MOCK_ROWS: Row[] = Array.from({ length: 24 }, (_, i) => {
  const statuses: RouteStatus[] = ['草稿', '活跃', '禁用']
  const types: RouteType[] = ['总是应用', '意图决策', '用户@命令']
  const scopes: RouteScope[] = ['全局配置', '分组1', '分组2']
  const st = statuses[i % 3]
  const scope = scopes[i % scopes.length]

  return {
    routeId: `A${String(i + 1).padStart(4, '0')}`,
    type: types[i % 3],
    terminal: `终端-${(i % 5) + 1} · ${['华东', '华北', '华南'][i % 3]}`,
    agent: `智能体 ${String.fromCharCode(65 + (i % 26))}-${(i % 9) + 1}`,
    description: '根据意图与终端能力将请求路由到对应工作区与智能体。',
    scope,
    workspaceLabel: scope === '全局配置' ? '全局配置' : `${scope} 工作区`,
    workspaceMembers: ['甲', '乙', '丙'].slice(0, (i % 3) + 1),
    status: st,
  }
})

function StatusBadge({ status }: { status: Row['status'] }) {
  if (status === '活跃') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
        活跃
      </span>
    )
  }
  if (status === '禁用') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-500">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
        禁用
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-500">
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
      草稿
    </span>
  )
}

function WorkspaceCell({ label, members }: { label: string; members: readonly string[] }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Badge
        variant="secondary"
        className="max-w-[136px] shrink-0 truncate border-zinc-200 bg-zinc-100 text-xs font-normal text-zinc-700"
      >
        {label}
      </Badge>
      <div className="flex shrink-0 -space-x-2">
        {members.map((m, idx) => (
          <div
            key={`${m}-${idx}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-zinc-200 text-xs font-medium text-zinc-700"
            title={m}
          >
            {m}
          </div>
        ))}
      </div>
    </div>
  )
}

const TERMINAL_COL_TH_CLASS: Record<TerminalColumnKey, string> = {
  routeId: 'w-[210px]',
  type: 'w-[210px]',
  terminal: 'w-[210px]',
  agent: 'w-[210px]',
  description: 'min-w-[269px]',
  workspace: 'w-[210px]',
  status: 'w-[210px]',
}

function TerminalRoutingDataCell({ row, colKey }: { row: Row; colKey: TerminalColumnKey }) {
  const tdBase = 'h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500'
  switch (colKey) {
    case 'routeId':
      return <td className={tdBase}>{row.routeId}</td>
    case 'type':
      return <td className={tdBase}>{row.type}</td>
    case 'terminal':
      return <td className={cn(tdBase, 'max-w-[210px] truncate')}>{row.terminal}</td>
    case 'agent':
      return <td className={tdBase}>{row.agent}</td>
    case 'description':
      return (
        <td className={cn(tdBase, 'max-w-[320px]')}>
          <span className="line-clamp-2">{row.description}</span>
        </td>
      )
    case 'workspace':
      return (
        <td className="h-[38px] px-4 py-3 align-middle">
          <WorkspaceCell label={row.workspaceLabel} members={row.workspaceMembers} />
        </td>
      )
    case 'status':
      return (
        <td className="h-[38px] px-4 py-3 align-middle">
          <StatusBadge status={row.status} />
        </td>
      )
  }
}

function TerminalRoutingFilterSidebar({
  showChain,
  onShowChainChange,
  searchKeyword,
  onSearchKeywordChange,
  selectedStatuses,
  onToggleStatus,
  statusCounts,
  selectedTypes,
  onToggleType,
  typeCounts,
  selectedScopes,
  onToggleScope,
  scopeCounts,
  onClearConditions,
  onOpenGlobalConfig,
  onOpenColumns,
  onCreateRoute,
}: {
  showChain: boolean
  onShowChainChange: (next: boolean) => void
  searchKeyword: string
  onSearchKeywordChange: (value: string) => void
  selectedStatuses: RouteStatus[]
  onToggleStatus: (status: RouteStatus) => void
  statusCounts: Record<RouteStatus, number>
  selectedTypes: RouteType[]
  onToggleType: (type: RouteType) => void
  typeCounts: Record<RouteType, number>
  selectedScopes: RouteScope[]
  onToggleScope: (scope: RouteScope) => void
  scopeCounts: Record<RouteScope, number>
  onClearConditions: () => void
  onOpenGlobalConfig: () => void
  onOpenColumns: () => void
  onCreateRoute: () => void
}) {
  type SidebarSection = 'status' | 'type' | 'scope'
  const [openedSections, setOpenedSections] = useState<Record<SidebarSection, boolean>>({
    status: true,
    type: true,
    scope: true,
  })

  const toggleSection = (section: SidebarSection) => {
    setOpenedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const statusOptions: RouteStatus[] = ['草稿', '活跃', '禁用']
  const typeOptions: RouteType[] = ['总是应用', '意图决策', '用户@命令']
  const scopeOptions: RouteScope[] = ['全局配置', '分组1', '分组2']

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-zinc-200 bg-white p-2.5">
      <div className="flex items-center justify-between px-2.5 py-1">
        <span className="text-xs leading-4 text-zinc-500">展示调用链</span>
        <Switch checked={showChain} onCheckedChange={onShowChainChange} aria-label="展示调用链" />
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          placeholder="搜索路由"
          value={searchKeyword}
          onChange={event => onSearchKeywordChange(event.target.value)}
          className="h-9 rounded-lg border-0 bg-zinc-50 pl-9 text-sm placeholder:text-zinc-400"
        />
      </div>

      <div className="border-b border-zinc-200 px-3 py-2">
        <button
          type="button"
          onClick={() => toggleSection('status')}
          aria-expanded={openedSections.status}
          className="mb-1 flex w-full items-center justify-between rounded-lg px-1 py-1 hover:bg-zinc-50"
        >
          <span className="text-xs font-semibold text-zinc-800">状态</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-zinc-400 transition-transform',
              openedSections.status ? '' : '-rotate-90',
            )}
            aria-hidden
          />
        </button>
        {openedSections.status ? (
          <div className="mt-2 space-y-2">
            {statusOptions.map(status => (
              <label key={status} className="flex h-6 cursor-pointer items-center gap-3">
                <Checkbox
                  id={`st-${status}`}
                  checked={selectedStatuses.includes(status)}
                  onCheckedChange={() => onToggleStatus(status)}
                />
                <span className="text-sm leading-5 text-zinc-500">
                  {status}（{statusCounts[status]}）
                </span>
              </label>
            ))}
          </div>
        ) : null}
      </div>

      <div className="border-b border-zinc-200 px-3 py-2">
        <button
          type="button"
          onClick={() => toggleSection('type')}
          aria-expanded={openedSections.type}
          className="mb-1 flex w-full items-center justify-between rounded-lg px-1 py-1 hover:bg-zinc-50"
        >
          <span className="text-xs font-semibold text-zinc-800">类型</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-zinc-400 transition-transform',
              openedSections.type ? '' : '-rotate-90',
            )}
            aria-hidden
          />
        </button>
        {openedSections.type ? (
          <div className="mt-2 space-y-2">
            {typeOptions.map(type => (
              <label key={type} className="flex h-6 cursor-pointer items-center gap-3">
                <Checkbox
                  id={`ty-${type}`}
                  checked={selectedTypes.includes(type)}
                  onCheckedChange={() => onToggleType(type)}
                />
                <span className="text-sm leading-5 text-zinc-500">
                  {type}（{typeCounts[type]}）
                </span>
              </label>
            ))}
          </div>
        ) : null}
      </div>

      <div className="border-b border-zinc-200 px-3 py-2">
        <button
          type="button"
          onClick={() => toggleSection('scope')}
          aria-expanded={openedSections.scope}
          className="mb-1 flex w-full items-center justify-between rounded-lg px-1 py-1 hover:bg-zinc-50"
        >
          <span className="text-xs font-semibold text-zinc-800">范围</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-zinc-400 transition-transform',
              openedSections.scope ? '' : '-rotate-90',
            )}
            aria-hidden
          />
        </button>
        {openedSections.scope ? (
          <div className="mt-2 space-y-2">
            {scopeOptions.map(scope => (
              <label key={scope} className="flex h-6 cursor-pointer items-center gap-3">
                <Checkbox
                  id={`sc-${scope}`}
                  checked={selectedScopes.includes(scope)}
                  onCheckedChange={() => onToggleScope(scope)}
                />
                <span className="text-sm leading-5 text-zinc-500">
                  {scope}（{scopeCounts[scope]}）
                </span>
              </label>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-2 px-3 py-2">
        <button type="button" onClick={onCreateRoute} className={sidebarActionBtn}>
          创建路由
        </button>
        <button type="button" onClick={onOpenGlobalConfig} className={sidebarActionBtn}>
          全局配置
        </button>
        <button type="button" onClick={onClearConditions} className={sidebarActionBtn}>
          清空条件
        </button>
        <button type="button" onClick={onOpenColumns} className={sidebarActionBtn}>
          自定义列
        </button>
      </div>
    </aside>
  )
}

export function TerminalRoutingPage() {
  const [page, setPage] = useState(1)
  const [showChain, setShowChain] = useState(false)
  const [globalConfigOpen, setGlobalConfigOpen] = useState(false)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [columnVisible, setColumnVisible] = useState<Record<TerminalColumnKey, boolean>>({
    ...DEFAULT_TERMINAL_COLUMNS_VISIBLE,
  })
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedStatuses, setSelectedStatuses] = useState<RouteStatus[]>([])
  const [selectedTypes, setSelectedTypes] = useState<RouteType[]>([])
  const [selectedScopes, setSelectedScopes] = useState<RouteScope[]>([])
  const pageSize = 10
  const rows = useMemo(() => MOCK_ROWS, [])

  const statusCounts = useMemo(
    () =>
      rows.reduce<Record<RouteStatus, number>>(
        (acc, row) => {
          acc[row.status] += 1
          return acc
        },
        { 草稿: 0, 活跃: 0, 禁用: 0 },
      ),
    [rows],
  )

  const typeCounts = useMemo(
    () =>
      rows.reduce<Record<RouteType, number>>(
        (acc, row) => {
          acc[row.type] += 1
          return acc
        },
        { 总是应用: 0, 意图决策: 0, '用户@命令': 0 },
      ),
    [rows],
  )

  const scopeCounts = useMemo(
    () =>
      rows.reduce<Record<RouteScope, number>>(
        (acc, row) => {
          acc[row.scope] += 1
          return acc
        },
        { 全局配置: 0, 分组1: 0, 分组2: 0 },
      ),
    [rows],
  )

  const filteredRows = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase()
    return rows.filter(row => {
      const keywordMatched =
        keyword.length === 0 ||
        row.routeId.toLowerCase().includes(keyword) ||
        row.terminal.toLowerCase().includes(keyword) ||
        row.agent.toLowerCase().includes(keyword) ||
        row.description.toLowerCase().includes(keyword)
      const statusMatched = selectedStatuses.length === 0 || selectedStatuses.includes(row.status)
      const typeMatched = selectedTypes.length === 0 || selectedTypes.includes(row.type)
      const scopeMatched = selectedScopes.length === 0 || selectedScopes.includes(row.scope)
      return keywordMatched && statusMatched && typeMatched && scopeMatched
    })
  }, [rows, searchKeyword, selectedStatuses, selectedTypes, selectedScopes])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const pageRows = filteredRows.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    setPage(1)
  }, [searchKeyword, selectedStatuses, selectedTypes, selectedScopes, showChain])

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const toggleFilterValue = <T extends string>(
    values: T[],
    value: T,
    setter: (next: T[]) => void,
  ) => {
    setter(values.includes(value) ? values.filter(item => item !== value) : [...values, value])
  }

  const clearConditions = () => {
    setSearchKeyword('')
    setSelectedStatuses([])
    setSelectedTypes([])
    setSelectedScopes([])
    setShowChain(false)
  }

  const visibleColumnKeys = useMemo(
    () => TERMINAL_COLUMN_ORDER.filter(k => columnVisible[k]),
    [columnVisible],
  )

  const tableColSpan = 1 + visibleColumnKeys.length

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full bg-white">
      <TerminalRoutingFilterSidebar
        showChain={showChain}
        onShowChainChange={setShowChain}
        searchKeyword={searchKeyword}
        onSearchKeywordChange={setSearchKeyword}
        selectedStatuses={selectedStatuses}
        onToggleStatus={status =>
          toggleFilterValue<RouteStatus>(selectedStatuses, status, setSelectedStatuses)
        }
        statusCounts={statusCounts}
        selectedTypes={selectedTypes}
        onToggleType={type => toggleFilterValue<RouteType>(selectedTypes, type, setSelectedTypes)}
        typeCounts={typeCounts}
        selectedScopes={selectedScopes}
        onToggleScope={scope => toggleFilterValue<RouteScope>(selectedScopes, scope, setSelectedScopes)}
        scopeCounts={scopeCounts}
        onClearConditions={clearConditions}
        onOpenGlobalConfig={() => setGlobalConfigOpen(true)}
        onOpenColumns={() => setColumnsOpen(true)}
        onCreateRoute={() => toast.info('创建路由功能即将上线')}
      />

      <TerminalRoutingGlobalConfigSheet open={globalConfigOpen} onOpenChange={setGlobalConfigOpen} />

      <Sheet open={columnsOpen} onOpenChange={setColumnsOpen}>
        <SheetContent side="right" className="border-l border-zinc-200 bg-white sm:max-w-sm">
          <SheetHeader className="border-b border-zinc-200 pr-10 text-left">
            <SheetTitle className="text-base font-medium text-zinc-900">自定义列</SheetTitle>
            <SheetDescription className="text-sm text-zinc-500">选择在表格中显示的列</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4 py-4">
            {TERMINAL_COLUMN_ORDER.map(key => (
              <label key={key} className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  checked={columnVisible[key]}
                  onCheckedChange={v => {
                    const nextOn = v === true
                    setColumnVisible(prev => {
                      const next = { ...prev, [key]: nextOn }
                      const count = TERMINAL_COLUMN_ORDER.filter(k => next[k]).length
                      if (count < 1) {
                        toast.message('至少保留一列')
                        return prev
                      }
                      return next
                    })
                  }}
                />
                <span className="text-sm text-zinc-700">{TERMINAL_COLUMN_LABELS[key]}</span>
              </label>
            ))}
            <button
              type="button"
              className="mt-2 rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 no-underline transition-colors hover:bg-zinc-50 hover:no-underline"
              onClick={() => setColumnVisible({ ...DEFAULT_TERMINAL_COLUMNS_VISIBLE })}
            >
              恢复默认
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5">
        {showChain ? (
          <TerminalRoutingCallChainCanvas />
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-auto">
              <div className="overflow-x-auto">
                <table className="w-full min-w-0 border-collapse text-left">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="sticky top-0 z-10 w-10 bg-zinc-50 px-2 py-3">
                        <Checkbox aria-label="全选" />
                      </th>
                      {visibleColumnKeys.map((colKey, colIdx) => {
                        const isLast = colIdx === visibleColumnKeys.length - 1
                        return (
                          <th
                            key={colKey}
                            className={cn(
                              'sticky top-0 z-10 bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900',
                              TERMINAL_COL_TH_CLASS[colKey],
                              isLast && 'pe-5',
                            )}
                          >
                            {TERMINAL_COLUMN_LABELS[colKey]}
                          </th>
                        )
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {pageRows.map(row => (
                      <tr key={row.routeId} className="bg-white hover:bg-zinc-50">
                        <td className="h-[38px] px-2 py-2 align-middle">
                          <Checkbox aria-label={`选择 ${row.routeId}`} />
                        </td>
                        {visibleColumnKeys.map(colKey => (
                          <TerminalRoutingDataCell key={colKey} row={row} colKey={colKey} />
                        ))}
                      </tr>
                    ))}
                    {pageRows.length === 0 ? (
                      <tr>
                        <td colSpan={tableColSpan} className="py-16 text-center text-sm text-zinc-500">
                          暂无数据
                        </td>
                      </tr>
                    ) : null}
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
          </>
        )}
      </div>
    </div>
  )
}
