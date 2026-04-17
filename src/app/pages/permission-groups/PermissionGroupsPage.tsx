import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, LayoutGrid, List, MoreHorizontal, Search } from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Input } from '@/app/components/ui/input'
import { Badge } from '@/app/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/app/components/ui/sheet'
import { Button } from '@/app/components/ui/button'
import { cn } from '@/app/components/ui/utils'

type ViewMode = 'table' | 'card'

type Row = {
  employeeId: string
  name: string
  status: string
  group: string
  email: string
  menuTags: readonly [string, string]
  lastAction: string
}

const STATUS_SET = ['活跃', '验证中', '禁用', '已过期'] as const
const GROUP_SET = ['企业管理员', '云端', '混合', '分组1', '分组2'] as const

const NAME_POOL = [
  '杨晋磊',
  '李嘉诚',
  '王芳',
  '刘洋',
  '陈晨',
  '赵敏',
  '周杰',
  '吴倩',
  '孙磊',
  '马超',
  '朱婷',
  '胡斌',
  '郭静',
  '林峰',
  '何欣',
  '高强',
  '罗薇',
  '邓凯',
  '彭丽',
  '曾宇',
  '蒋楠',
  '蔡明',
  '丁磊',
  '魏晨',
  '薛洋',
  '叶青',
  '阎肃',
  '余欢',
  '潘越',
  '杜若',
  '夏雨',
] as const

function padId(n: number) {
  return `A${String(n).padStart(4, '0')}`
}

const MOCK_ROWS: Row[] = Array.from({ length: 30 }, (_, i) => {
  const n = i + 1
  const status = STATUS_SET[i % STATUS_SET.length]
  const group = GROUP_SET[i % GROUP_SET.length]
  const domain = i % 2 === 0 ? 'jszfti.com' : 'example.com'
  const emailLocal = NAME_POOL[i % NAME_POOL.length].toLowerCase().replace(/\s/g, '')
  return {
    employeeId: padId(n),
    name: NAME_POOL[i % NAME_POOL.length],
    status,
    group,
    email: `${emailLocal}@${domain}`,
    menuTags: ['仪表盘', '权限分组'] as const,
    lastAction: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')} ${String(9 + (i % 10)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
  }
})

function getVisiblePageItems(current: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 1) return [1]
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
  }
  const pages = new Set<number>()
  pages.add(1)
  pages.add(totalPages)
  for (let p = current - 1; p <= current + 1; p++) {
    if (p > 1 && p < totalPages) pages.add(p)
  }
  const sorted = [...pages].sort((a, b) => a - b)
  const out: Array<number | 'ellipsis'> = []
  let prev = 0
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push('ellipsis')
    out.push(p)
    prev = p
  }
  return out
}

type SidebarSection = 'view' | 'status' | 'group'

/** 表格数据列（不含左侧勾选列） */
type TableColumnKey = 'employeeId' | 'name' | 'status' | 'group' | 'email' | 'menus' | 'lastAction'

const TABLE_COLUMN_DEFS: { key: TableColumnKey; label: string; widthPx: number }[] = [
  { key: 'employeeId', label: '员工ID', widthPx: 210 },
  { key: 'name', label: '姓名', widthPx: 210 },
  { key: 'status', label: '状态', widthPx: 210 },
  { key: 'group', label: '分组', widthPx: 210 },
  { key: 'email', label: '邮箱', widthPx: 210 },
  { key: 'menus', label: '分配菜单', widthPx: 261 },
  { key: 'lastAction', label: '最新操作', widthPx: 210 },
]

const CHECKBOX_COL_PX = 32

function defaultColumnVisibility(): Record<TableColumnKey, boolean> {
  return Object.fromEntries(TABLE_COLUMN_DEFS.map(d => [d.key, true])) as Record<TableColumnKey, boolean>
}

function countVisibleColumns(vis: Record<TableColumnKey, boolean>) {
  return TABLE_COLUMN_DEFS.filter(d => vis[d.key]).length
}

function MenuTagBadges({ tags }: { tags: readonly [string, string] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map(tag => (
        <span
          key={tag}
          className="inline-flex items-center rounded-lg bg-zinc-100 px-2 py-0.5 text-sm font-normal leading-5 text-zinc-600"
        >
          {tag}
        </span>
      ))}
    </div>
  )
}

function PermissionFilterSidebar({
  view,
  onViewChange,
  searchKeyword,
  onSearchKeywordChange,
  selectedStatuses,
  onToggleStatus,
  selectedGroups,
  onToggleGroup,
  statusCounts,
  groupCounts,
  onClearConditions,
  onOpenCustomColumns,
}: {
  view: ViewMode
  onViewChange: (v: ViewMode) => void
  searchKeyword: string
  onSearchKeywordChange: (value: string) => void
  selectedStatuses: string[]
  onToggleStatus: (status: string) => void
  selectedGroups: string[]
  onToggleGroup: (groupName: string) => void
  statusCounts: Record<string, number>
  groupCounts: Record<string, number>
  onClearConditions: () => void
  onOpenCustomColumns: () => void
}) {
  const [openedSections, setOpenedSections] = useState<Record<SidebarSection, boolean>>({
    view: true,
    status: true,
    group: true,
  })

  const toggleSection = (section: SidebarSection) => {
    setOpenedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const statusOptions = STATUS_SET.map(id => ({
    id,
    label: `${id}（${statusCounts[id] ?? 0}）`,
  }))
  const groupOptions = [...GROUP_SET]

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-zinc-200 bg-white p-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          placeholder="搜索人员"
          value={searchKeyword}
          onChange={event => onSearchKeywordChange(event.target.value)}
          className="h-9 rounded-lg border-0 bg-zinc-50 pl-9 text-sm placeholder:text-zinc-400"
        />
      </div>

      <div className="border-b border-zinc-200 px-3 py-2">
        <button
          type="button"
          onClick={() => toggleSection('view')}
          className="mb-1 flex w-full items-center justify-between"
        >
          <span className="text-xs font-semibold text-zinc-800">视图</span>
          <ChevronDown
            className={cn('h-4 w-4 text-zinc-400 transition-transform', openedSections.view ? '' : '-rotate-90')}
          />
        </button>
        {openedSections.view ? (
          <div className="mt-2 space-y-2">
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
        ) : null}
      </div>

      <div className="border-b border-zinc-200 px-3 py-2">
        <button
          type="button"
          onClick={() => toggleSection('status')}
          className="mb-1 flex w-full items-center justify-between"
        >
          <span className="text-xs font-semibold text-zinc-800">状态</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-zinc-400 transition-transform',
              openedSections.status ? '' : '-rotate-90',
            )}
          />
        </button>
        {openedSections.status ? (
          <div className="mt-2 space-y-2">
            {statusOptions.map(({ id, label }) => (
              <label key={id} className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  id={`st-${id}`}
                  checked={selectedStatuses.includes(id)}
                  onCheckedChange={() => onToggleStatus(id)}
                />
                <span className="text-sm leading-5 text-zinc-500">{label}</span>
              </label>
            ))}
          </div>
        ) : null}
      </div>

      <div className="border-b border-zinc-200 px-3 py-2">
        <button
          type="button"
          onClick={() => toggleSection('group')}
          className="mb-1 flex w-full items-center justify-between"
        >
          <span className="text-xs font-semibold text-zinc-800">分组</span>
          <ChevronDown
            className={cn('h-4 w-4 text-zinc-400 transition-transform', openedSections.group ? '' : '-rotate-90')}
          />
        </button>
        {openedSections.group ? (
          <div className="mt-2 space-y-2">
            {groupOptions.map(groupName => (
              <label key={groupName} className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  id={`group-${groupName}`}
                  checked={selectedGroups.includes(groupName)}
                  onCheckedChange={() => onToggleGroup(groupName)}
                />
                <span className={cn('text-sm', groupName === '企业管理员' ? 'text-zinc-400' : 'text-zinc-500')}>
                  {groupName}（{groupCounts[groupName] ?? 0}）
                </span>
                {groupName === '企业管理员' ? (
                  <Badge variant="secondary" className="border-zinc-200 bg-zinc-100 text-xs font-normal text-zinc-600">
                    系统
                  </Badge>
                ) : null}
              </label>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-1 px-3 py-2">
        <button
          type="button"
          className="block w-full rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
        >
          创建用户
        </button>
        <button
          type="button"
          className="block w-full rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
        >
          创建分组
        </button>
        <button
          type="button"
          className="block w-full rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
        >
          权限接入（API Keys）
        </button>
        <button
          type="button"
          onClick={onClearConditions}
          className="block w-full rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
        >
          清空条件
        </button>
        <button
          type="button"
          onClick={onOpenCustomColumns}
          className="block w-full rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
        >
          自定义列
        </button>
      </div>
    </aside>
  )
}

function TablePaginationBar({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  total: number
  page: number
  pageSize: number
  onPageChange: (next: number) => void
  onPageSizeChange: (next: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = useMemo(() => getVisiblePageItems(safePage, totalPages), [safePage, totalPages])

  return (
    <div className="flex min-h-9 shrink-0 flex-wrap items-center gap-3 border-t border-zinc-200 bg-white px-2 py-2">
      <div className="inline-flex overflow-hidden rounded-lg border border-zinc-200">
        <button
          type="button"
          aria-label="上一页"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          className="flex h-8 w-8 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="下一页"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          className="flex h-8 w-8 items-center justify-center border-l border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-0.5">
        {pageItems.map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`e-${idx}`}
              className="flex h-9 min-w-9 items-center justify-center text-zinc-500"
              aria-hidden
            >
              <MoreHorizontal className="h-4 w-4" />
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={cn(
                'flex h-9 min-w-[34px] items-center justify-center rounded-lg px-2 text-sm leading-5 transition-colors',
                item === safePage ? 'bg-zinc-100 font-medium text-zinc-900' : 'text-zinc-600 hover:bg-zinc-50',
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

      <Select value={String(pageSize)} onValueChange={v => onPageSizeChange(Number(v))}>
        <SelectTrigger size="sm" className="h-8 w-[4.5rem] rounded-lg border-zinc-200 bg-white px-2 text-sm text-zinc-700">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start">
          <SelectItem value="10">10</SelectItem>
          <SelectItem value="20">20</SelectItem>
          <SelectItem value="30">30</SelectItem>
          <SelectItem value="50">50</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export function PermissionGroupsPage() {
  const [view, setView] = useState<ViewMode>('table')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])
  const [columnVisibility, setColumnVisibility] = useState<Record<TableColumnKey, boolean>>(defaultColumnVisibility)
  const [customColumnsOpen, setCustomColumnsOpen] = useState(false)

  const tableMinWidthPx = useMemo(() => {
    let w = CHECKBOX_COL_PX
    for (const d of TABLE_COLUMN_DEFS) {
      if (columnVisibility[d.key]) w += d.widthPx
    }
    return w
  }, [columnVisibility])

  const visibleDataColumnCount = useMemo(() => countVisibleColumns(columnVisibility), [columnVisibility])

  const toggleColumnVisibility = (key: TableColumnKey) => {
    setColumnVisibility(prev => {
      if (prev[key] && countVisibleColumns(prev) <= 1) return prev
      return { ...prev, [key]: !prev[key] }
    })
  }

  const resetColumnVisibility = () => {
    setColumnVisibility(defaultColumnVisibility())
  }

  const rows = useMemo(() => MOCK_ROWS, [])
  const statusCounts = useMemo(() => {
    return rows.reduce<Record<string, number>>((acc, row) => {
      acc[row.status] = (acc[row.status] ?? 0) + 1
      return acc
    }, {})
  }, [rows])
  const groupCounts = useMemo(() => {
    return rows.reduce<Record<string, number>>((acc, row) => {
      acc[row.group] = (acc[row.group] ?? 0) + 1
      return acc
    }, {})
  }, [rows])
  const filteredRows = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase()
    return rows.filter(row => {
      const keywordMatched =
        keyword.length === 0 ||
        row.employeeId.toLowerCase().includes(keyword) ||
        row.name.toLowerCase().includes(keyword) ||
        row.email.toLowerCase().includes(keyword) ||
        row.group.toLowerCase().includes(keyword)
      const statusMatched = selectedStatuses.length === 0 || selectedStatuses.includes(row.status)
      const groupMatched = selectedGroups.length === 0 || selectedGroups.includes(row.group)
      return keywordMatched && statusMatched && groupMatched
    })
  }, [rows, searchKeyword, selectedStatuses, selectedGroups])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const pageRows = filteredRows.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    setPage(1)
  }, [searchKeyword, selectedGroups, selectedStatuses, pageSize])

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const toggleFilterValue = (values: string[], value: string, setter: (next: string[]) => void) => {
    setter(values.includes(value) ? values.filter(item => item !== value) : [...values, value])
  }

  const clearConditions = () => {
    setSearchKeyword('')
    setSelectedStatuses([])
    setSelectedGroups([])
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full bg-white">
      <PermissionFilterSidebar
        view={view}
        onViewChange={setView}
        searchKeyword={searchKeyword}
        onSearchKeywordChange={setSearchKeyword}
        selectedStatuses={selectedStatuses}
        onToggleStatus={status => toggleFilterValue(selectedStatuses, status, setSelectedStatuses)}
        selectedGroups={selectedGroups}
        onToggleGroup={groupName => toggleFilterValue(selectedGroups, groupName, setSelectedGroups)}
        statusCounts={statusCounts}
        groupCounts={groupCounts}
        onClearConditions={clearConditions}
        onOpenCustomColumns={() => setCustomColumnsOpen(true)}
      />

      <Sheet open={customColumnsOpen} onOpenChange={setCustomColumnsOpen}>
        <SheetContent side="right" className="gap-0 border-zinc-200 bg-white p-0 sm:max-w-sm">
          <SheetHeader className="border-b border-zinc-200 p-4 pr-12">
            <SheetTitle className="text-base font-semibold text-zinc-900">自定义列</SheetTitle>
            <SheetDescription className="text-sm text-zinc-500">
              选择在表格中显示的列（至少保留一列）。
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-1 p-4">
            {TABLE_COLUMN_DEFS.map(def => {
              const checked = columnVisibility[def.key]
              const disableUncheck = checked && visibleDataColumnCount <= 1
              return (
                <label
                  key={def.key}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-zinc-50"
                >
                  <Checkbox
                    id={`col-${def.key}`}
                    checked={checked}
                    disabled={disableUncheck}
                    onCheckedChange={() => toggleColumnVisibility(def.key)}
                  />
                  <span className="text-sm leading-5 text-zinc-700">{def.label}</span>
                </label>
              )
            })}
          </div>
          <SheetFooter className="border-t border-zinc-200 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-200"
              onClick={() => {
                resetColumnVisibility()
              }}
            >
              恢复默认
            </Button>
            <SheetClose asChild>
              <Button type="button" className="bg-zinc-900 text-white hover:bg-zinc-800">
                完成
              </Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5">
        {view === 'card' ? (
          <>
            <div className="grid min-h-0 flex-1 gap-3 overflow-auto sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pageRows.map(row => (
                <article key={row.employeeId} className="border border-zinc-200 bg-white p-4">
                  {columnVisibility.name ? (
                    <p className="text-sm font-medium text-zinc-900">{row.name}</p>
                  ) : (
                    <p className="text-sm font-medium text-zinc-900">
                      {columnVisibility.employeeId ? row.employeeId : row.name}
                    </p>
                  )}
                  {columnVisibility.employeeId && columnVisibility.name ? (
                    <p className="mt-1 text-xs text-zinc-500">{row.employeeId}</p>
                  ) : null}
                  {columnVisibility.status ? (
                    <p className="mt-3 text-xs text-zinc-500">状态：{row.status}</p>
                  ) : null}
                  {columnVisibility.group ? (
                    <p className="mt-1 text-xs text-zinc-500">分组：{row.group}</p>
                  ) : null}
                  {columnVisibility.email ? (
                    <p className="mt-1 truncate text-xs text-zinc-500">{row.email}</p>
                  ) : null}
                  {columnVisibility.menus ? (
                    <div className="mt-3">
                      <p className="mb-1.5 text-xs font-medium text-zinc-700">分配菜单</p>
                      <MenuTagBadges tags={row.menuTags} />
                    </div>
                  ) : null}
                  {columnVisibility.lastAction ? (
                    <p className="mt-3 text-xs tabular-nums text-zinc-500">{row.lastAction}</p>
                  ) : null}
                </article>
              ))}
              {pageRows.length === 0 ? (
                <div className="col-span-full flex items-center justify-center py-16 text-sm text-zinc-500">暂无数据</div>
              ) : null}
            </div>
            <TablePaginationBar
              total={total}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-auto">
              <div className="overflow-x-auto">
                <table
                  className="w-full table-fixed border-collapse text-left"
                  style={{ minWidth: tableMinWidthPx }}
                >
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="sticky top-0 z-10 w-8 bg-zinc-50 px-2 py-2">
                        <div className="flex h-[38px] items-center">
                          <Checkbox aria-label="全选" />
                        </div>
                      </th>
                      {columnVisibility.employeeId ? (
                        <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                          <div className="flex h-[38px] items-center">员工ID</div>
                        </th>
                      ) : null}
                      {columnVisibility.name ? (
                        <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                          <div className="flex h-[38px] items-center">姓名</div>
                        </th>
                      ) : null}
                      {columnVisibility.status ? (
                        <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                          <div className="flex h-[38px] items-center">状态</div>
                        </th>
                      ) : null}
                      {columnVisibility.group ? (
                        <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                          <div className="flex h-[38px] items-center">分组</div>
                        </th>
                      ) : null}
                      {columnVisibility.email ? (
                        <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                          <div className="flex h-[38px] items-center">邮箱</div>
                        </th>
                      ) : null}
                      {columnVisibility.menus ? (
                        <th className="sticky top-0 z-10 w-[261px] bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                          <div className="flex h-[38px] items-center">分配菜单</div>
                        </th>
                      ) : null}
                      {columnVisibility.lastAction ? (
                        <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                          <div className="flex h-[38px] items-center">最新操作</div>
                        </th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {pageRows.map(row => (
                      <tr key={row.employeeId} className="bg-white hover:bg-zinc-50">
                        <td className="w-8 px-2 py-2 align-middle">
                          <div className="flex h-[38px] items-center">
                            <Checkbox aria-label={`选择 ${row.name}`} />
                          </div>
                        </td>
                        {columnVisibility.employeeId ? (
                          <td className="w-[210px] px-2 py-2 align-middle text-sm font-normal leading-5 text-zinc-500">
                            <div className="flex h-[38px] items-center">{row.employeeId}</div>
                          </td>
                        ) : null}
                        {columnVisibility.name ? (
                          <td className="w-[210px] px-2 py-2 align-middle text-sm font-normal leading-5 text-zinc-500">
                            <div className="flex h-[38px] items-center">{row.name}</div>
                          </td>
                        ) : null}
                        {columnVisibility.status ? (
                          <td className="w-[210px] px-2 py-2 align-middle text-sm font-normal leading-5 text-zinc-500">
                            <div className="flex h-[38px] items-center">{row.status}</div>
                          </td>
                        ) : null}
                        {columnVisibility.group ? (
                          <td className="w-[210px] px-2 py-2 align-middle text-sm font-normal leading-5 text-zinc-500">
                            <div className="flex h-[38px] items-center">{row.group}</div>
                          </td>
                        ) : null}
                        {columnVisibility.email ? (
                          <td className="w-[210px] px-2 py-2 align-middle text-sm font-normal leading-5 text-zinc-500">
                            <div className="flex h-[38px] items-center">
                              <span className="truncate">{row.email}</span>
                            </div>
                          </td>
                        ) : null}
                        {columnVisibility.menus ? (
                          <td className="w-[261px] px-2 py-2 align-middle">
                            <div className="flex min-h-[38px] items-center">
                              <MenuTagBadges tags={row.menuTags} />
                            </div>
                          </td>
                        ) : null}
                        {columnVisibility.lastAction ? (
                          <td className="w-[210px] px-2 py-2 align-middle text-sm font-normal leading-5 text-zinc-500">
                            <div className="flex h-[38px] items-center tabular-nums">{row.lastAction}</div>
                          </td>
                        ) : null}
                      </tr>
                    ))}
                    {pageRows.length === 0 ? (
                      <tr>
                        <td colSpan={1 + visibleDataColumnCount} className="py-16 text-center text-sm text-zinc-500">
                          暂无数据
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>

            <TablePaginationBar
              total={total}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </div>
    </div>
  )
}
