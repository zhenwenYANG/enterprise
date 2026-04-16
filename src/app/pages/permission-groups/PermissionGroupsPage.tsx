import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, LayoutGrid, List, Search } from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Input } from '@/app/components/ui/input'
import { Badge } from '@/app/components/ui/badge'
import { cn } from '@/app/components/ui/utils'

type ViewMode = 'table' | 'card'

type Row = {
  employeeId: string
  name: string
  status: string
  group: string
  email: string
  menus: string
  lastAction: string
}

const MOCK_ROWS: Row[] = Array.from({ length: 20 }, (_, i) => ({
  employeeId: `E-${10000 + i}`,
  name: `用户 ${i + 1}`,
  status: i % 3 === 0 ? '活跃' : i % 3 === 1 ? '验证中' : '禁用',
  group: i % 3 === 0 ? '企业管理员' : i % 3 === 1 ? '分组1' : '分组2',
  email: `user${i + 1}@example.com`,
  menus: '仪表盘, 效率评估',
  lastAction: '2026-03-01 14:20',
}))

type SidebarSection = 'view' | 'status' | 'group'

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
}) {
  const [openedSections, setOpenedSections] = useState<Record<SidebarSection, boolean>>({
    view: true,
    status: true,
    group: true,
  })

  const toggleSection = (section: SidebarSection) => {
    setOpenedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const statusOptions = [
    { id: '活跃', label: `活跃（${statusCounts['活跃'] ?? 0}）` },
    { id: '验证中', label: `验证中（${statusCounts['验证中'] ?? 0}）` },
    { id: '禁用', label: `禁用（${statusCounts['禁用'] ?? 0}）` },
  ]
  const groupOptions = ['企业管理员', '分组1', '分组2']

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

      <div className="space-y-2 px-3 py-2">
        <button type="button" className="block w-full text-left text-sm text-zinc-900 hover:underline">
          创建用户
        </button>
        <button type="button" className="block w-full text-left text-sm text-zinc-900 hover:underline">
          创建分组
        </button>
        <button type="button" className="block w-full text-left text-sm text-zinc-900 hover:underline">
          权限接入（API Keys）
        </button>
        <button
          type="button"
          onClick={onClearConditions}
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

export function PermissionGroupsPage() {
  const [view, setView] = useState<ViewMode>('table')
  const [page, setPage] = useState(1)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])
  const pageSize = 10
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
  }, [searchKeyword, selectedGroups, selectedStatuses])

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
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5">
        {view === 'card' ? (
          <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pageRows.map(row => (
              <article key={row.employeeId} className="border border-zinc-200 bg-white p-4">
                <p className="text-sm font-medium text-zinc-900">{row.name}</p>
                <p className="mt-1 text-xs text-zinc-500">{row.employeeId}</p>
                <p className="mt-3 text-xs text-zinc-500">状态：{row.status}</p>
                <p className="mt-1 text-xs text-zinc-500">分组：{row.group}</p>
                <p className="mt-1 truncate text-xs text-zinc-500">{row.email}</p>
              </article>
            ))}
            {pageRows.length === 0 ? (
              <div className="col-span-full flex items-center justify-center py-16 text-sm text-zinc-500">暂无数据</div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-auto">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1200px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="sticky top-0 z-10 w-10 bg-zinc-50 px-2 py-3">
                        <Checkbox aria-label="全选" />
                      </th>
                      <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                        员工ID
                      </th>
                      <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                        姓名
                      </th>
                      <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                        状态
                      </th>
                      <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                        分组
                      </th>
                      <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                        邮箱
                      </th>
                      <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                        分配菜单
                      </th>
                      <th className="sticky top-0 z-10 w-[210px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                        最新操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {pageRows.map(row => (
                      <tr key={row.employeeId} className="bg-white hover:bg-zinc-50">
                        <td className="h-[38px] px-2 py-2 align-middle">
                          <Checkbox aria-label={`选择 ${row.name}`} />
                        </td>
                        <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                          {row.employeeId}
                        </td>
                        <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                          {row.name}
                        </td>
                        <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                          {row.status}
                        </td>
                        <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                          {row.group}
                        </td>
                        <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                          {row.email}
                        </td>
                        <td className="h-[38px] max-w-[210px] truncate px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                          {row.menus}
                        </td>
                        <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500 tabular-nums">
                          {row.lastAction}
                        </td>
                      </tr>
                    ))}
                    {pageRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-16 text-center text-sm text-zinc-500">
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
