import { useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  MoreHorizontal,
  PackageOpen,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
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
import { cn } from '@/app/components/ui/utils'

type DeviceRow = {
  id: string
  name: string
  userId: string
  mac: string
  boundAgent: string
  boundVoice: string
  status: string
  lastOnline: string
  boundAt: string
}

type DeviceColumnKey =
  | 'id'
  | 'name'
  | 'userId'
  | 'mac'
  | 'boundAgent'
  | 'boundVoice'
  | 'status'
  | 'lastOnline'
  | 'boundAt'
  | 'actions'

const USER_OPTIONS = [
  '杨晋磊（研发部）',
  '杨振文（研发部）',
  '赵敏（研发部）',
  '顾杰',
  '杨正文',
] as const

const MOCK_ROWS: DeviceRow[] = []

const DEVICE_COLUMN_LABELS: Record<DeviceColumnKey, string> = {
  id: '设备ID',
  name: '设备名称',
  userId: '用户ID',
  mac: 'MAC地址',
  boundAgent: '绑定智能体',
  boundVoice: '绑定音色',
  status: '状态',
  lastOnline: '最后在线',
  boundAt: '绑定时间',
  actions: '操作',
}

const DEVICE_COLUMN_ORDER: DeviceColumnKey[] = [
  'id',
  'name',
  'userId',
  'mac',
  'boundAgent',
  'boundVoice',
  'status',
  'lastOnline',
  'boundAt',
  'actions',
]

const DEFAULT_DEVICE_COLUMNS_VISIBLE: Record<DeviceColumnKey, boolean> = {
  id: true,
  name: true,
  userId: true,
  mac: true,
  boundAgent: true,
  boundVoice: true,
  status: true,
  lastOnline: true,
  boundAt: true,
  actions: true,
}

const DEVICE_COL_TH_CLASS: Record<DeviceColumnKey, string> = {
  id: 'min-w-[120px]',
  name: 'min-w-[140px]',
  userId: 'min-w-[120px]',
  mac: 'min-w-[140px]',
  boundAgent: 'min-w-[140px]',
  boundVoice: 'min-w-[120px]',
  status: 'min-w-[100px]',
  lastOnline: 'min-w-[160px]',
  boundAt: 'min-w-[160px]',
  actions: 'min-w-[100px]',
}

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

function FilterSidebarTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-3 py-2">
      <span className="text-xs font-semibold text-zinc-800">{children}</span>
      <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform" aria-hidden />
    </div>
  )
}

function FilterCheckboxRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string
  checked: boolean
  onCheckedChange: (v: boolean) => void
}) {
  return (
    <label className="flex h-6 cursor-pointer items-center gap-3 px-3 text-sm font-normal text-zinc-500 hover:bg-zinc-50">
      <Checkbox checked={checked} onCheckedChange={v => onCheckedChange(v === true)} className="size-4" />
      <span className="min-w-0 truncate">{label}</span>
    </label>
  )
}

function DeviceDataCell({ row, colKey }: { row: DeviceRow; colKey: DeviceColumnKey }) {
  const tdBase = 'px-4 py-3 text-sm font-normal leading-5 text-zinc-500'
  switch (colKey) {
    case 'id':
      return <td className={cn('min-w-[120px] font-mono', tdBase)}>{row.id}</td>
    case 'name':
      return <td className={cn('min-w-[140px]', tdBase)}>{row.name}</td>
    case 'userId':
      return <td className={cn('min-w-[120px] font-mono', tdBase)}>{row.userId}</td>
    case 'mac':
      return <td className={cn('min-w-[140px] font-mono', tdBase)}>{row.mac}</td>
    case 'boundAgent':
      return <td className={cn('min-w-[140px]', tdBase)}>{row.boundAgent}</td>
    case 'boundVoice':
      return <td className={cn('min-w-[120px]', tdBase)}>{row.boundVoice}</td>
    case 'status':
      return <td className={cn('min-w-[100px]', tdBase)}>{row.status}</td>
    case 'lastOnline':
      return <td className={cn('min-w-[160px]', tdBase)}>{row.lastOnline}</td>
    case 'boundAt':
      return <td className={cn('min-w-[160px]', tdBase)}>{row.boundAt}</td>
    case 'actions':
      return <td className={cn('min-w-[100px]', tdBase)}>—</td>
  }
}

export function DeviceManagementPage() {
  const [deviceSearch, setDeviceSearch] = useState('')
  const [userSearch, setUserSearch] = useState('')
  const [userPick, setUserPick] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(USER_OPTIONS.map(o => [o, false])),
  )
  const [statusOnline, setStatusOnline] = useState(false)
  const [statusOffline, setStatusOffline] = useState(false)
  const [statusMaintenance, setStatusMaintenance] = useState(false)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [columnVisible, setColumnVisible] = useState<Record<DeviceColumnKey, boolean>>({
    ...DEFAULT_DEVICE_COLUMNS_VISIBLE,
  })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const total = MOCK_ROWS.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = useMemo(() => getVisiblePageItems(safePage, totalPages), [safePage, totalPages])

  const [rowSelection, setRowSelection] = useState<Set<string>>(() => new Set())

  const visibleRows = MOCK_ROWS
  const visibleColumnKeys = useMemo(
    () => DEVICE_COLUMN_ORDER.filter(key => columnVisible[key]),
    [columnVisible],
  )
  const tableColSpan = 1 + visibleColumnKeys.length

  const allVisibleSelected =
    visibleRows.length > 0 && visibleRows.every(r => rowSelection.has(r.id))

  const toggleRow = (id: string, checked: boolean) => {
    setRowSelection(prev => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const toggleAllPage = (checked: boolean) => {
    setRowSelection(prev => {
      const next = new Set(prev)
      for (const r of visibleRows) {
        if (checked) next.add(r.id)
        else next.delete(r.id)
      }
      return next
    })
  }

  const clearFilters = () => {
    setDeviceSearch('')
    setUserSearch('')
    setUserPick(Object.fromEntries(USER_OPTIONS.map(o => [o, false])))
    setStatusOnline(false)
    setStatusOffline(false)
    setStatusMaintenance(false)
    toast.success('已清空条件')
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-h-0 flex-col bg-white lg:flex-row">
      <aside className="flex max-h-full min-h-0 w-[280px] shrink-0 flex-col border-r border-zinc-200 bg-white">
        <div className="flex flex-col gap-2.5 p-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={deviceSearch}
              onChange={e => setDeviceSearch(e.target.value)}
              placeholder="搜索设备名称、ID、MAC地址..."
              className="h-9 rounded-lg border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm placeholder:text-zinc-400"
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto border-t border-zinc-200">
          <div className="border-b border-zinc-200 px-0 py-2">
            <FilterSidebarTitle>用户</FilterSidebarTitle>
            <div className="mx-3 rounded-lg border border-zinc-200">
              <div className="relative border-b border-zinc-200">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  placeholder="搜索用户（取权限分组基础表）"
                  className="h-9 rounded-t-lg rounded-b-none border-0 bg-white pl-9 pr-3 text-sm shadow-none placeholder:text-zinc-400 focus-visible:ring-0"
                />
              </div>
              <div className="flex flex-col gap-2.5 px-3 py-2">
                {USER_OPTIONS.map(o => (
                  <FilterCheckboxRow
                    key={o}
                    label={o}
                    checked={userPick[o] ?? false}
                    onCheckedChange={v => setUserPick(s => ({ ...s, [o]: v }))}
                  />
                ))}
              </div>
              <button
                type="button"
                className="flex w-full items-center justify-end gap-2 border-t border-zinc-200 px-3 py-2 text-zinc-500 hover:bg-zinc-50"
                aria-label="展开或排序"
              >
                <ChevronsUpDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="border-b border-zinc-200 py-2">
            <FilterSidebarTitle>状态</FilterSidebarTitle>
            <div className="flex flex-col gap-1">
              <FilterCheckboxRow label="在线（0）" checked={statusOnline} onCheckedChange={setStatusOnline} />
              <FilterCheckboxRow label="离线（0）" checked={statusOffline} onCheckedChange={setStatusOffline} />
              <FilterCheckboxRow
                label="维护中（0）"
                checked={statusMaintenance}
                onCheckedChange={setStatusMaintenance}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1 px-3 py-2">
            <Button
              type="button"
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={() =>
                toast.message('绑定新设备', {
                  description: '将跳转或打开绑定流程。',
                })
              }
            >
              绑定新设备
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={clearFilters}
            >
              清空条件
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={() => setColumnsOpen(true)}
            >
              自定义列
            </Button>
          </div>
        </div>
      </aside>

      <Sheet open={columnsOpen} onOpenChange={setColumnsOpen}>
        <SheetContent side="right" className="border-l border-zinc-200 bg-white sm:max-w-sm">
          <SheetHeader className="border-b border-zinc-200 pr-10 text-left">
            <SheetTitle className="text-base font-semibold text-zinc-900">自定义列</SheetTitle>
            <SheetDescription className="text-sm text-zinc-500">选择在表格中显示的列</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4 py-4">
            {DEVICE_COLUMN_ORDER.map(key => (
              <label key={key} className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  checked={columnVisible[key]}
                  onCheckedChange={v => {
                    const nextOn = v === true
                    setColumnVisible(prev => {
                      const next = { ...prev, [key]: nextOn }
                      const count = DEVICE_COLUMN_ORDER.filter(k => next[k]).length
                      if (count < 1) {
                        toast.message('至少保留一列')
                        return prev
                      }
                      return next
                    })
                  }}
                />
                <span className="text-sm text-zinc-700">{DEVICE_COLUMN_LABELS[key]}</span>
              </label>
            ))}
            <button
              type="button"
              className="mt-2 rounded-lg px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
              onClick={() => setColumnVisible({ ...DEFAULT_DEVICE_COLUMNS_VISIBLE })}
            >
              恢复默认
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="min-h-0 flex-1 overflow-x-auto overflow-y-auto">
          <div className="inline-block min-w-full px-2.5 pb-2.5 pt-2.5 align-top">
            <table className="w-full min-w-[1280px] border-collapse">
              <thead className="sticky top-0 z-10 bg-zinc-50">
                <tr className="border-b border-zinc-200">
                  <th className="w-8 px-2 py-3">
                    <Checkbox
                      checked={allVisibleSelected}
                      onCheckedChange={v => toggleAllPage(v === true)}
                      className="size-4"
                      aria-label="全选"
                    />
                  </th>
                  {visibleColumnKeys.map(colKey => (
                    <th
                      key={colKey}
                      className={cn(
                        DEVICE_COL_TH_CLASS[colKey],
                        'px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900',
                      )}
                    >
                      {DEVICE_COLUMN_LABELS[colKey]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={tableColSpan} className="px-4 py-16">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <PackageOpen className="h-12 w-12 text-zinc-400" aria-hidden />
                        <p className="text-sm text-zinc-500">暂无数据</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  visibleRows.map(r => (
                    <tr key={r.id} className="bg-white hover:bg-zinc-50">
                      <td className="w-8 px-2 py-3" onClick={e => e.stopPropagation()}>
                        <Checkbox
                          checked={rowSelection.has(r.id)}
                          onCheckedChange={v => toggleRow(r.id, v === true)}
                          className="size-4"
                          aria-label={`选择 ${r.id}`}
                        />
                      </td>
                      {visibleColumnKeys.map(colKey => (
                        <DeviceDataCell key={`${r.id}-${colKey}`} row={r} colKey={colKey} />
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex min-h-9 shrink-0 flex-wrap items-center gap-3 border-t border-zinc-200 bg-white p-3">
          <div className="inline-flex overflow-hidden rounded-lg border border-zinc-200">
            <button
              type="button"
              aria-label="上一页"
              disabled={safePage <= 1}
              onClick={() => setPage(Math.max(1, safePage - 1))}
              className="flex h-8 w-8 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="下一页"
              disabled={safePage >= totalPages}
              onClick={() => setPage(Math.min(totalPages, safePage + 1))}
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
                  onClick={() => setPage(item)}
                  className={cn(
                    'flex h-8 min-w-9 items-center justify-center rounded-lg px-2 text-xs leading-5 transition-colors',
                    item === safePage ? 'bg-zinc-100 font-medium text-zinc-900' : 'text-zinc-600 hover:bg-zinc-50',
                  )}
                >
                  {item}
                </button>
              ),
            )}
          </div>

          <p className="text-xs text-zinc-500">共计 {total} 行数据，每页</p>

          <Select value={String(pageSize)} onValueChange={v => setPageSize(Number(v))}>
            <SelectTrigger size="sm" className="h-8 w-[4.5rem] rounded-lg border-zinc-200 bg-white px-2 text-xs text-zinc-700">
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
      </div>
    </div>
  )
}
