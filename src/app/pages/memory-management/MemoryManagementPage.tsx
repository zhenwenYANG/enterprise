import { useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  MoreHorizontal,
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
import { cn } from '@/app/components/ui/utils'

type MemoryRow = {
  id: string
  memoryId: string
  fileName: string
  overview: string
  ownerInitial: string
  createdAt: string
  lastModified: string
  status: string
}

const OWNER_OPTIONS = [
  '杨晋磊（研发部）',
  '杨振文（研发部）',
  '赵敏（研发部）',
  '顾杰',
  '杨正文',
] as const

const STATUS_POOL = [
  '可用',
  '弃用',
  '运行中',
  '维护中',
  '已暂停',
  '待审核',
  '处理中',
  '已完成',
] as const

const OWNER_SLUG: Record<string, string> = {
  杨晋磊: 'yangjinlei',
  杨振文: 'yangzhenwen',
  赵敏: 'zhaomin',
  顾杰: 'gujie',
  杨正文: 'yangzhengwen',
}

const MOCK_ROWS: MemoryRow[] = Array.from({ length: 24 }, (_, i) => {
  const day = String((i % 27) + 1).padStart(2, '0')
  const suffix = `202612${String((i % 28) + 1).padStart(2, '0')}`
  const owners = ['杨晋磊', '杨振文', '赵敏', '顾杰', '杨正文'] as const
  const owner = owners[i % owners.length]
  const slug = OWNER_SLUG[owner] ?? `user${i}`
  return {
    id: `mem-${i}-${suffix}`,
    memoryId: `${slug}/${suffix}`,
    fileName: `${owner}的${suffix}记忆`,
    overview:
      i % 3 === 0
        ? '为项目组提供价格询价与供应商比价摘要，支撑采购与会签。'
        : i % 3 === 1
          ? '优化供应链报价分析工具，沉淀可复用的询价模板与风险提示。'
          : '归纳设备巡检要点与作业安全提醒，便于对话中快速引用。',
    ownerInitial: owner[0] ?? '?',
    createdAt: `2025-${String((i % 9) + 1).padStart(2, '0')}-${day}`,
    lastModified: `2025-12-${day} ${String(9 + (i % 8)).padStart(2, '0')}:00`,
    status: STATUS_POOL[i % STATUS_POOL.length],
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

function StatusCell({ status }: { status: string }) {
  const base = 'inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium'
  if (status === '可用') {
    return (
      <span className={cn(base, 'border-green-200 bg-green-50 text-green-700')}>
        <span className="mr-1.5 inline-block size-1.5 rounded-full bg-green-500" aria-hidden />
        {status}
      </span>
    )
  }
  if (status === '弃用') {
    return (
      <span className={cn(base, 'border-zinc-200 bg-zinc-50 text-zinc-500')}>
        <span className="mr-1.5 inline-block size-1.5 rounded-full bg-zinc-400" aria-hidden />
        {status}
      </span>
    )
  }
  return <span className="text-sm font-normal leading-5 text-zinc-500">{status}</span>
}

export function MemoryManagementPage() {
  const [memorySearch, setMemorySearch] = useState('')
  const [ownerSearch, setOwnerSearch] = useState('')
  const [ownerPick, setOwnerPick] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(OWNER_OPTIONS.map(o => [o, false])),
  )
  const [statusAvailable, setStatusAvailable] = useState(false)
  const [statusDeprecated, setStatusDeprecated] = useState(false)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const total = 1200
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = useMemo(() => getVisiblePageItems(safePage, totalPages), [safePage, totalPages])

  const [rowSelection, setRowSelection] = useState<Set<string>>(() => new Set())

  const visibleRows = MOCK_ROWS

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
    setMemorySearch('')
    setOwnerSearch('')
    setOwnerPick(Object.fromEntries(OWNER_OPTIONS.map(o => [o, false])))
    setStatusAvailable(false)
    setStatusDeprecated(false)
    toast.success('已清空条件')
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-h-0 flex-col bg-white lg:flex-row">
      <aside className="flex max-h-full min-h-0 w-[280px] shrink-0 flex-col border-r border-zinc-200 bg-white">
        <div className="flex flex-col gap-2.5 p-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={memorySearch}
              onChange={e => setMemorySearch(e.target.value)}
              placeholder="搜索记忆"
              className="h-9 rounded-lg border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm placeholder:text-zinc-400"
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto border-t border-zinc-200">
          <div className="border-b border-zinc-200 px-0 py-2">
            <FilterSidebarTitle>所有者</FilterSidebarTitle>
            <div className="mx-3 rounded-lg border border-zinc-200">
              <div className="relative border-b border-zinc-200">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  value={ownerSearch}
                  onChange={e => setOwnerSearch(e.target.value)}
                  placeholder="搜索所有者（取权限分组基础表）"
                  className="h-9 rounded-t-lg rounded-b-none border-0 bg-white pl-9 pr-3 text-sm shadow-none placeholder:text-zinc-400 focus-visible:ring-0"
                />
              </div>
              <div className="flex flex-col gap-2.5 px-3 py-2">
                {OWNER_OPTIONS.map(o => (
                  <FilterCheckboxRow
                    key={o}
                    label={o}
                    checked={ownerPick[o] ?? false}
                    onCheckedChange={v => setOwnerPick(s => ({ ...s, [o]: v }))}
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
              <FilterCheckboxRow label="可用（50）" checked={statusAvailable} onCheckedChange={setStatusAvailable} />
              <FilterCheckboxRow label="弃用（50）" checked={statusDeprecated} onCheckedChange={setStatusDeprecated} />
            </div>
          </div>

          <div className="flex flex-col gap-1 px-3 py-2">
            <Button
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={() => toast.message('记忆规则', { description: '将对接按用户 mem.md 与会话 logid 绑定策略。' })}
            >
              记忆规则
            </Button>
            <Button
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={clearFilters}
            >
              清空条件
            </Button>
            <Button
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={() => toast.message('自定义列')}
            >
              自定义列
            </Button>
          </div>
        </div>
      </aside>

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
                  <th className="min-w-[240px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    记忆ID
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    文件名称
                  </th>
                  <th className="min-w-[238px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    记忆概览
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    所有者
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    创建时间
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    最后修改
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    状态
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {visibleRows.map(r => (
                  <tr key={r.id} className="bg-white hover:bg-zinc-50">
                    <td className="w-8 px-2 py-3" onClick={e => e.stopPropagation()}>
                      <Checkbox
                        checked={rowSelection.has(r.id)}
                        onCheckedChange={v => toggleRow(r.id, v === true)}
                        className="size-4"
                        aria-label={`选择 ${r.memoryId}`}
                      />
                    </td>
                    <td className="min-w-[200px] max-w-[280px] px-4 py-3 align-top font-mono text-sm font-normal leading-5 text-zinc-500 break-all whitespace-normal">
                      {r.memoryId}
                    </td>
                    <td className="min-w-[210px] max-w-[320px] px-4 py-3 align-top text-sm font-normal leading-5 text-zinc-500 break-words whitespace-normal">
                      {r.fileName}
                    </td>
                    <td className="min-w-[238px] max-w-[420px] px-4 py-3 align-top text-sm font-normal leading-5 text-zinc-500 break-words whitespace-normal">
                      {r.overview}
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700"
                        title="所有者"
                      >
                        {r.ownerInitial}
                      </div>
                    </td>
                    <td className="min-w-[160px] px-4 py-3 align-top text-sm font-normal leading-5 text-zinc-500 whitespace-normal">
                      {r.createdAt}
                    </td>
                    <td className="min-w-[180px] px-4 py-3 align-top font-mono text-sm font-normal leading-5 text-zinc-500 whitespace-normal break-all">
                      {r.lastModified}
                    </td>
                    <td className="min-w-[120px] px-4 py-3 align-top">
                      <StatusCell status={r.status} />
                    </td>
                  </tr>
                ))}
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
