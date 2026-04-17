import { Fragment, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  LayoutGrid,
  List,
  MoreHorizontal,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/app/components/ui/collapsible'
import { Input } from '@/app/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/app/components/ui/sheet'
import { Switch } from '@/app/components/ui/switch'
import { Badge } from '@/app/components/ui/badge'
import { cn } from '@/app/components/ui/utils'
import {
  APP_STATUS_OPTIONS,
  EFFICIENCY_PLAZA_MOCK_ROWS,
  OWNER_OPTIONS,
  WORKSPACE_OPTIONS,
  type AppStatus,
  type EfficiencyPlazaAppRow as Row,
  type WorkspaceScope,
} from './efficiencyPlazaMock'

type ViewMode = 'table' | 'card'

type ColumnKey =
  | 'appId'
  | 'appName'
  | 'description'
  | 'owner'
  | 'workspace'
  | 'publishedAt'
  | 'updatedAt'

const COLUMN_LABELS: Record<ColumnKey, string> = {
  appId: '应用ID',
  appName: '应用名称',
  description: '应用描述',
  owner: '所有者',
  workspace: '工作区',
  publishedAt: '发布时间',
  updatedAt: '最后修改',
}

const DEFAULT_VISIBLE: Record<ColumnKey, boolean> = {
  appId: true,
  appName: true,
  description: true,
  owner: true,
  workspace: true,
  publishedAt: true,
  updatedAt: true,
}

/** Figma 2505:17728 所有者列：32×32 Avatar */
function OwnerAvatarCell({ initials, title }: { initials: string; title: string }) {
  return (
    <div
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700"
      title={title}
    >
      {initials}
    </div>
  )
}

/** Figma 2505:17728 工作区列：Badge(max 136) + Avatar Stack */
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

function statusBadgeClass(status: AppStatus): string {
  if (status === '启用') return 'border-green-200 bg-green-50 text-green-700'
  if (status === '下线') return 'border-zinc-200 bg-zinc-50 text-zinc-500'
  return 'border-blue-200 bg-blue-50 text-blue-700'
}

/** 卡片视图（Figma 网格卡片规范：border + rounded-lg + p-4，无阴影） */
function EfficiencyPlazaAppCard({
  row,
  onOpen,
}: {
  row: Row
  onOpen: () => void
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
      className="flex cursor-pointer flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium text-zinc-900">{row.appName}</h3>
          <p className="mt-0.5 truncate font-mono text-xs text-zinc-400">{row.appId}</p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded border px-2 py-0.5 text-xs font-medium',
            statusBadgeClass(row.status),
          )}
        >
          {row.status}
        </span>
      </div>
      <p className="line-clamp-3 text-xs leading-5 text-zinc-500">{row.description}</p>
      <div className="flex min-w-0 items-center gap-2">
        <OwnerAvatarCell initials={row.ownerInitials} title={row.owner} />
        <span className="min-w-0 truncate text-xs text-zinc-500">{row.owner}</span>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2 border-t border-zinc-100 pt-3">
        <Badge
          variant="secondary"
          className="max-w-[140px] shrink-0 truncate border-zinc-200 bg-zinc-100 text-xs font-normal text-zinc-700"
        >
          {row.workspace}
        </Badge>
        <div className="flex shrink-0 -space-x-1.5">
          {row.workspaceMembers.slice(0, 3).map((m, idx) => (
            <div
              key={`${m}-${idx}`}
              className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-zinc-200 text-[10px] font-medium text-zinc-700"
              title={m}
            >
              {m}
            </div>
          ))}
        </div>
        <span className="ml-auto shrink-0 text-xs tabular-nums text-zinc-400">{row.updatedAt}</span>
      </div>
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

function toggleSet<T>(prev: Set<T>, v: T): Set<T> {
  const next = new Set(prev)
  if (next.has(v)) next.delete(v)
  else next.add(v)
  return next
}

function filterRows(
  rows: Row[],
  appSearch: string,
  selectedOwners: Set<string>,
  selectedStatuses: Set<AppStatus>,
  selectedWorkspaces: Set<WorkspaceScope>,
): Row[] {
  const q = appSearch.trim().toLowerCase()
  return rows.filter(row => {
    if (q) {
      const hit =
        row.appId.toLowerCase().includes(q) ||
        row.appName.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q)
      if (!hit) return false
    }
    if (selectedOwners.size > 0 && !selectedOwners.has(row.ownerId)) return false
    if (selectedStatuses.size > 0 && !selectedStatuses.has(row.status)) return false
    if (selectedWorkspaces.size > 0 && !selectedWorkspaces.has(row.workspace)) return false
    return true
  })
}

type SidebarSection = 'view' | 'owner' | 'status' | 'scope'

const DEFAULT_SECTION_OPEN: Record<SidebarSection, boolean> = {
  view: true,
  owner: true,
  status: true,
  scope: true,
}

function EfficiencyPlazaFilterSidebar({
  view,
  onViewChange,
  appSearch,
  onAppSearchChange,
  ownerSearch,
  onOwnerSearchChange,
  ownerPanelExpanded,
  onOwnerPanelExpandedChange,
  selectedOwners,
  onToggleOwner,
  filteredOwnerOptions,
  ownerCounts,
  selectedStatuses,
  onToggleStatus,
  statusCounts,
  selectedWorkspaces,
  onToggleWorkspace,
  workspaceCounts,
  onClearConditions,
  onOpenEnvConfig,
  onOpenColumns,
}: {
  view: ViewMode
  onViewChange: (v: ViewMode) => void
  appSearch: string
  onAppSearchChange: (v: string) => void
  ownerSearch: string
  onOwnerSearchChange: (v: string) => void
  ownerPanelExpanded: boolean
  onOwnerPanelExpandedChange: (v: boolean) => void
  selectedOwners: Set<string>
  onToggleOwner: (id: string) => void
  filteredOwnerOptions: readonly { id: string; label: string }[]
  ownerCounts: Record<string, number>
  selectedStatuses: Set<AppStatus>
  onToggleStatus: (s: AppStatus) => void
  statusCounts: Record<AppStatus, number>
  selectedWorkspaces: Set<WorkspaceScope>
  onToggleWorkspace: (w: WorkspaceScope) => void
  workspaceCounts: Record<WorkspaceScope, number>
  onClearConditions: () => void
  onOpenEnvConfig: () => void
  onOpenColumns: () => void
}) {
  const [sectionOpen, setSectionOpen] = useState<Record<SidebarSection, boolean>>(() => ({
    ...DEFAULT_SECTION_OPEN,
  }))

  const setSection = (key: SidebarSection) => (open: boolean) => {
    setSectionOpen(prev => ({ ...prev, [key]: open }))
  }

  const handleClearConditions = () => {
    setSectionOpen({ ...DEFAULT_SECTION_OPEN })
    onClearConditions()
  }

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-zinc-200 bg-white p-2.5">
      <div className="relative shrink-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          placeholder="搜索应用"
          value={appSearch}
          onChange={e => onAppSearchChange(e.target.value)}
          className="h-9 rounded-lg border-0 bg-zinc-50 pl-9 text-sm placeholder:text-zinc-400"
        />
      </div>

      <Collapsible open={sectionOpen.view} onOpenChange={setSection('view')} className="w-full border-b border-zinc-200">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
          <span className="text-xs font-semibold text-zinc-800">视图</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="data-[state=closed]:animate-none">
          <div className="space-y-2 px-3 pb-2 pt-1">
            <button
              type="button"
              onClick={() => onViewChange('table')}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-1 py-1 text-left text-sm transition-colors',
                view === 'table' ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900',
              )}
            >
              <List className="h-4 w-4 shrink-0" />
              表格
            </button>
            <button
              type="button"
              onClick={() => onViewChange('card')}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-1 py-1 text-left text-sm transition-colors',
                view === 'card' ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900',
              )}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" />
              卡片
            </button>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible open={sectionOpen.owner} onOpenChange={setSection('owner')} className="w-full border-b border-zinc-200">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
          <span className="text-xs font-semibold text-zinc-800">所有者</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="data-[state=closed]:animate-none">
          <div className="px-3 pb-2 pt-1">
            <div className="rounded-lg border border-zinc-200">
              <div className="border-b border-zinc-200 px-3 py-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <Input
                    placeholder="搜索所有者（取权限分组基础表）"
                    value={ownerSearch}
                    onChange={e => onOwnerSearchChange(e.target.value)}
                    className="h-9 rounded-lg border-0 bg-zinc-50 pl-8 text-xs placeholder:text-zinc-400"
                  />
                </div>
              </div>
              <div
                className={cn(
                  'space-y-2 overflow-y-auto px-3 py-2 transition-[max-height] duration-200',
                  ownerPanelExpanded ? 'max-h-[min(400px,50vh)]' : 'max-h-[176px]',
                )}
              >
                {filteredOwnerOptions.length === 0 ? (
                  <p className="py-2 text-sm text-zinc-400">无匹配所有者</p>
                ) : (
                  filteredOwnerOptions.map(({ id, label }) => (
                    <label key={id} className="flex cursor-pointer items-center gap-3">
                      <Checkbox
                        id={`owner-${id}`}
                        checked={selectedOwners.has(id)}
                        onCheckedChange={() => onToggleOwner(id)}
                      />
                      <span
                        className={cn(
                          'text-sm leading-5',
                          id === 'o4' ? 'text-zinc-400' : 'text-zinc-500',
                        )}
                      >
                        {label}（{ownerCounts[id] ?? 0}）
                      </span>
                    </label>
                  ))
                )}
              </div>
              <div className="flex items-center justify-end border-t border-zinc-200 px-3 py-2">
                <button
                  type="button"
                  onClick={() => onOwnerPanelExpandedChange(!ownerPanelExpanded)}
                  className="text-zinc-400 hover:text-zinc-600"
                  aria-expanded={ownerPanelExpanded}
                  aria-label={ownerPanelExpanded ? '收起列表' : '展开列表'}
                  title={ownerPanelExpanded ? '收起列表' : '展开列表'}
                >
                  <ChevronsUpDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible open={sectionOpen.status} onOpenChange={setSection('status')} className="w-full border-b border-zinc-200">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
          <span className="text-xs font-semibold text-zinc-800">状态</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="data-[state=closed]:animate-none">
          <div className="space-y-2 px-3 pb-2 pt-1">
            {APP_STATUS_OPTIONS.map(st => (
              <label key={st} className="flex h-6 cursor-pointer items-center gap-3">
                <Checkbox
                  id={`st-${st}`}
                  checked={selectedStatuses.has(st)}
                  onCheckedChange={() => onToggleStatus(st)}
                />
                <span className="text-sm leading-5 text-zinc-500">
                  {st}（{statusCounts[st]}）
                </span>
              </label>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible open={sectionOpen.scope} onOpenChange={setSection('scope')} className="w-full border-b border-zinc-200">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
          <span className="text-xs font-semibold text-zinc-800">范围</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="data-[state=closed]:animate-none">
          <div className="space-y-2 px-3 pb-2 pt-1">
            {WORKSPACE_OPTIONS.map(ws => (
              <label key={ws} className="flex h-6 cursor-pointer items-center gap-3">
                <Checkbox
                  id={`sc-${ws}`}
                  checked={selectedWorkspaces.has(ws)}
                  onCheckedChange={() => onToggleWorkspace(ws)}
                />
                <span className="text-sm leading-5 text-zinc-500">
                  {ws}（{workspaceCounts[ws]}）
                </span>
              </label>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <div className="space-y-2 px-3 py-2">
        <button
          type="button"
          onClick={onOpenEnvConfig}
          className="block w-full rounded-lg px-1 py-1 text-left text-sm text-zinc-900 hover:bg-zinc-50"
        >
          环境配置
        </button>
        <button
          type="button"
          onClick={handleClearConditions}
          className="block w-full rounded-lg px-1 py-1 text-left text-sm text-zinc-900 hover:bg-zinc-50"
        >
          清空条件
        </button>
        <button
          type="button"
          onClick={onOpenColumns}
          className="block w-full rounded-lg px-1 py-1 text-left text-sm text-zinc-900 hover:bg-zinc-50"
        >
          自定义列
        </button>
      </div>
    </aside>
  )
}

export function EfficiencyPlazaPage() {
  const navigate = useNavigate()
  const [view, setView] = useState<ViewMode>('table')
  const [page, setPage] = useState(1)
  const [appSearch, setAppSearch] = useState('')
  const [ownerSearch, setOwnerSearch] = useState('')
  const [ownerPanelExpanded, setOwnerPanelExpanded] = useState(false)
  const [selectedOwners, setSelectedOwners] = useState<Set<string>>(() => new Set())
  const [selectedStatuses, setSelectedStatuses] = useState<Set<AppStatus>>(() => new Set())
  const [selectedWorkspaces, setSelectedWorkspaces] = useState<Set<WorkspaceScope>>(() => new Set())
  const [visible, setVisible] = useState<Record<ColumnKey, boolean>>({ ...DEFAULT_VISIBLE })
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [envConfigOpen, setEnvConfigOpen] = useState(false)
  const [envCloudDriveUrl, setEnvCloudDriveUrl] = useState('')
  const [envSandboxRun, setEnvSandboxRun] = useState(true)
  const [pageSize, setPageSize] = useState(10)

  const rows = useMemo(() => EFFICIENCY_PLAZA_MOCK_ROWS, [])

  const ownerCounts = useMemo(() => {
    const acc: Record<string, number> = {}
    for (const o of OWNER_OPTIONS) acc[o.id] = 0
    for (const r of rows) {
      acc[r.ownerId] = (acc[r.ownerId] ?? 0) + 1
    }
    return acc
  }, [rows])

  const statusCounts = useMemo(
    () =>
      rows.reduce<Record<AppStatus, number>>(
        (acc, row) => {
          acc[row.status] += 1
          return acc
        },
        { 启用: 0, 下线: 0, pending: 0 },
      ),
    [rows],
  )

  const workspaceCounts = useMemo(
    () =>
      rows.reduce<Record<WorkspaceScope, number>>(
        (acc, row) => {
          acc[row.workspace] += 1
          return acc
        },
        { 默认工作区: 0, 分组1: 0, 分组2: 0 },
      ),
    [rows],
  )

  const filteredOwnerOptions = useMemo(() => {
    const q = ownerSearch.trim().toLowerCase()
    if (!q) return OWNER_OPTIONS
    return OWNER_OPTIONS.filter(o => o.label.toLowerCase().includes(q))
  }, [ownerSearch])

  const filteredRows = useMemo(
    () => filterRows(rows, appSearch, selectedOwners, selectedStatuses, selectedWorkspaces),
    [rows, appSearch, selectedOwners, selectedStatuses, selectedWorkspaces],
  )

  const filterKey = useMemo(
    () =>
      JSON.stringify({
        appSearch,
        owners: [...selectedOwners].sort(),
        statuses: [...selectedStatuses].sort(),
        workspaces: [...selectedWorkspaces].sort(),
      }),
    [appSearch, selectedOwners, selectedStatuses, selectedWorkspaces],
  )

  useEffect(() => {
    setPage(1)
  }, [filterKey, view])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const pageItems = useMemo(() => buildPageList(safePage, totalPages), [safePage, totalPages])

  useEffect(() => {
    setPage(p => Math.min(p, totalPages))
  }, [totalPages])

  const toggleOwner = (id: string) => {
    setSelectedOwners(prev => toggleSet(prev, id))
  }

  const toggleStatus = (s: AppStatus) => {
    setSelectedStatuses(prev => toggleSet(prev, s))
  }

  const toggleWorkspace = (w: WorkspaceScope) => {
    setSelectedWorkspaces(prev => toggleSet(prev, w))
  }

  const clearConditions = () => {
    setAppSearch('')
    setOwnerSearch('')
    setOwnerPanelExpanded(false)
    setSelectedOwners(new Set())
    setSelectedStatuses(new Set())
    setSelectedWorkspaces(new Set())
    setPage(1)
  }

  const visibleKeys = (Object.keys(COLUMN_LABELS) as ColumnKey[]).filter(k => visible[k])

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full bg-white">
      <EfficiencyPlazaFilterSidebar
        view={view}
        onViewChange={setView}
        appSearch={appSearch}
        onAppSearchChange={setAppSearch}
        ownerSearch={ownerSearch}
        onOwnerSearchChange={setOwnerSearch}
        ownerPanelExpanded={ownerPanelExpanded}
        onOwnerPanelExpandedChange={setOwnerPanelExpanded}
        selectedOwners={selectedOwners}
        onToggleOwner={toggleOwner}
        filteredOwnerOptions={filteredOwnerOptions}
        ownerCounts={ownerCounts}
        selectedStatuses={selectedStatuses}
        onToggleStatus={toggleStatus}
        statusCounts={statusCounts}
        selectedWorkspaces={selectedWorkspaces}
        onToggleWorkspace={toggleWorkspace}
        workspaceCounts={workspaceCounts}
        onClearConditions={clearConditions}
        onOpenEnvConfig={() => {
          setColumnsOpen(false)
          setEnvConfigOpen(true)
        }}
        onOpenColumns={() => {
          setEnvConfigOpen(false)
          setColumnsOpen(true)
        }}
      />

      <Sheet open={envConfigOpen} onOpenChange={setEnvConfigOpen}>
        <SheetContent
          side="right"
          className="flex h-full w-full flex-col gap-0 border-l border-zinc-200 bg-white p-0 shadow-none sm:max-w-md [&>button]:top-3 [&>button]:right-3"
        >
          <div className="flex h-8 shrink-0 items-center border-b border-zinc-200 px-4 pr-12">
            <SheetTitle className="text-left text-sm font-normal leading-5 text-zinc-900">
              环境配置
            </SheetTitle>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-2">
            <div className="flex flex-col gap-2.5">
              <p className="text-xs font-semibold leading-4 text-zinc-800">默认环境</p>

              <div className="flex flex-col gap-1">
                <label htmlFor="efficiency-plaza-env-cloud-url" className="text-sm leading-5 text-zinc-500">
                  云盘地址
                </label>
                <Input
                  id="efficiency-plaza-env-cloud-url"
                  value={envCloudDriveUrl}
                  onChange={e => setEnvCloudDriveUrl(e.target.value)}
                  placeholder=""
                  className="h-9 rounded-lg border-zinc-200 bg-white text-sm placeholder:text-zinc-400 focus-visible:border-zinc-900 focus-visible:ring-zinc-900/20"
                />
              </div>

              <div className="flex h-6 items-center justify-between gap-2">
                <span className="text-xs leading-4 text-zinc-500" id="efficiency-plaza-env-sandbox-label">
                  沙盒运行
                </span>
                <Switch
                  checked={envSandboxRun}
                  onCheckedChange={setEnvSandboxRun}
                  className="data-[state=checked]:bg-lime-500"
                  aria-labelledby="efficiency-plaza-env-sandbox-label"
                />
              </div>
            </div>

            <div className="mt-2.5 flex flex-row justify-end gap-2.5">
              <Button
                type="button"
                variant="secondary"
                className="h-9 min-h-9 rounded-lg bg-zinc-100 text-zinc-900 hover:bg-zinc-200/80"
                onClick={() => setEnvConfigOpen(false)}
              >
                取消
              </Button>
              <Button
                type="button"
                className="h-9 min-h-9 rounded-lg bg-zinc-900 text-zinc-50 hover:bg-zinc-800"
                onClick={() => {
                  toast.success('环境配置已保存')
                  setEnvConfigOpen(false)
                }}
              >
                确认
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={columnsOpen} onOpenChange={setColumnsOpen}>
        <SheetContent side="right" className="border-l border-zinc-200 bg-white sm:max-w-sm">
          <SheetHeader className="border-b border-zinc-200 pr-10 text-left">
            <SheetTitle className="text-base text-zinc-900">自定义列</SheetTitle>
            <SheetDescription className="text-sm text-zinc-500">
              选择在表格中显示的列
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4 py-4">
            {(Object.keys(COLUMN_LABELS) as ColumnKey[]).map(key => (
              <label key={key} className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  checked={visible[key]}
                  onCheckedChange={v => {
                    const on = v === true
                    if (!on && visibleKeys.length <= 1) {
                      toast.message('至少保留一列')
                      return
                    }
                    setVisible(prev => ({ ...prev, [key]: on }))
                  }}
                />
                <span className="text-sm text-zinc-700">{COLUMN_LABELS[key]}</span>
              </label>
            ))}
            <button
              type="button"
              className="mt-2 text-left text-sm text-zinc-900 hover:underline"
              onClick={() => setVisible({ ...DEFAULT_VISIBLE })}
            >
              恢复默认
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5">
        <>
          {view === 'card' ? (
            <div className="min-h-0 flex-1 overflow-auto">
              {pageRows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-sm text-zinc-500">
                  暂无数据
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {pageRows.map(row => (
                    <EfficiencyPlazaAppCard
                      key={row.appId}
                      row={row}
                      onOpen={() => {
                        void navigate(`/efficiency-plaza/app/${encodeURIComponent(row.appId)}`)
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="min-h-0 flex-1 overflow-auto">
              <div className="overflow-x-auto">
                {/*
                  Figma 2505:17728 table：外边距 10px 由外层 p-2.5 承担；
                  列宽 32 + 240 + 210 + 238 + 210×4 = 1560px，行高 38px。
                */}
                <table className="w-full min-w-[1560px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="sticky top-0 z-10 h-[38px] w-8 bg-zinc-50 px-2 align-middle">
                        <Checkbox aria-label="全选" />
                      </th>
                      {visibleKeys.map(col => (
                        <th
                          key={col}
                          className={cn(
                            'sticky top-0 z-10 h-[38px] bg-zinc-50 px-4 align-middle text-base font-medium leading-6 text-zinc-900',
                            col === 'appId' ? 'w-[240px]' : col === 'description' ? 'min-w-[238px] max-w-[238px]' : 'w-[210px]',
                          )}
                        >
                          {COLUMN_LABELS[col]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {pageRows.map(row => (
                      <tr
                        key={row.appId}
                        className="cursor-pointer bg-white hover:bg-zinc-50"
                        onClick={() => {
                          void navigate(`/efficiency-plaza/app/${encodeURIComponent(row.appId)}`)
                        }}
                      >
                        <td
                          className="h-[38px] w-8 px-2 align-middle"
                          onClick={e => e.stopPropagation()}
                        >
                          <Checkbox aria-label={`选择 ${row.appName}`} />
                        </td>
                        {visibleKeys.map(col => (
                          <Fragment key={col}>
                            {col === 'appId' && (
                              <td className="h-[38px] w-[240px] px-4 align-middle font-mono text-sm font-normal leading-5 text-zinc-500">
                                {row.appId}
                              </td>
                            )}
                            {col === 'appName' && (
                              <td className="h-[38px] max-w-[210px] truncate px-4 align-middle text-sm font-normal leading-5 text-zinc-500">
                                {row.appName}
                              </td>
                            )}
                            {col === 'description' && (
                              <td className="h-[38px] max-w-[238px] px-4 align-middle text-sm font-normal leading-5 text-zinc-500">
                                <span className="line-clamp-2">{row.description}</span>
                              </td>
                            )}
                            {col === 'owner' && (
                              <td className="h-[38px] w-[210px] px-2 align-middle">
                                <OwnerAvatarCell initials={row.ownerInitials} title={row.owner} />
                              </td>
                            )}
                            {col === 'workspace' && (
                              <td className="h-[38px] w-[210px] px-2 align-middle">
                                <WorkspaceCell label={row.workspace} members={row.workspaceMembers} />
                              </td>
                            )}
                            {col === 'publishedAt' && (
                              <td className="h-[38px] w-[210px] px-4 align-middle text-sm font-normal leading-5 text-zinc-500 tabular-nums">
                                {row.publishedAt}
                              </td>
                            )}
                            {col === 'updatedAt' && (
                              <td className="h-[38px] w-[210px] px-4 align-middle text-sm font-normal leading-5 text-zinc-500 tabular-nums">
                                {row.updatedAt}
                              </td>
                            )}
                          </Fragment>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex min-h-[36px] shrink-0 flex-wrap items-center gap-2 border-t border-zinc-200 bg-white p-3 sm:justify-between sm:gap-3">
            <p className="text-xs text-zinc-500">
              共 {total} 条，第 {safePage} / {totalPages} 页
            </p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex flex-wrap items-center gap-0">
                <button
                  type="button"
                  aria-label="上一页"
                  disabled={safePage <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors',
                    'hover:bg-zinc-50 hover:text-zinc-900',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60',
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
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60',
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
                        'inline-flex min-h-9 min-w-[34px] items-center justify-center rounded-lg px-2 text-xs',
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
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">每页</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={v => {
                    setPageSize(Number(v))
                    setPage(1)
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-8 w-[72px] shrink-0 rounded-lg border-zinc-200 bg-white px-2 text-xs text-zinc-700 shadow-none"
                    aria-label="每页条数"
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
        </>
      </div>
    </div>
  )
}
