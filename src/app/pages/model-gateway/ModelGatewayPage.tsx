import { Fragment, useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/app/components/ui/badge'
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/app/components/ui/collapsible'
import { Switch } from '@/app/components/ui/switch'
import { cn } from '@/app/components/ui/utils'

const PROVIDER_OPTIONS = ['阿里云', '腾讯云', 'Modelscope'] as const
const STATUS_OPTIONS = ['启用', '下线', 'pending'] as const
const TASK_OPTIONS = ['vl', 'ocr', 'text'] as const
const PARAM_OPTIONS = ['8B', '32B', '4B'] as const
const PRECISION_OPTIONS = ['4bit', '8bit', '16bit'] as const
const DEPLOYMENT_OPTIONS = ['192.168.3.1', 'yun.tencent.com', 'aliyun.com'] as const

type Row = {
  modelId: string
  modelName: string
  taskType: string
  paramScale: string
  modelFunctions: string[]
  baseModel: string
  provider: (typeof PROVIDER_OPTIONS)[number]
  contentElement: string
  status: (typeof STATUS_OPTIONS)[number]
  precision: (typeof PRECISION_OPTIONS)[number]
  deployment: (typeof DEPLOYMENT_OPTIONS)[number]
}

const FUNCTION_TAGS = [
  ['图像描述', '视觉理解'],
  ['文本生成'],
  ['视觉理解', '文本生成'],
  ['图像描述'],
  ['OCR', '版面理解'],
] as const

const TASK_TYPES = ['-vl', '-ocr', '-text'] as const
const PARAMS = ['-8B', '-32B', '-4B'] as const
const BASE_MODELS = ['Qwen', 'Aria', 'Zephyr', 'Nexus', 'Llama-3', 'InternVL2'] as const

const MOCK_ROWS: Row[] = Array.from({ length: 30 }, (_, i) => {
  const n = i + 1
  const slug = ['integrity', 'honesty', 'vision', 'nexus', 'aria'][i % 5]
  return {
    modelId: `${slug}-vl-instruct${PARAMS[i % PARAMS.length]}`,
    modelName: `${slug}-${n}`,
    taskType: TASK_TYPES[i % TASK_TYPES.length],
    paramScale: PARAMS[i % PARAMS.length],
    modelFunctions: [...FUNCTION_TAGS[i % FUNCTION_TAGS.length]],
    baseModel: BASE_MODELS[i % BASE_MODELS.length],
    provider: PROVIDER_OPTIONS[i % PROVIDER_OPTIONS.length],
    contentElement: i % 3 === 0 ? '文本' : i % 3 === 1 ? '图像' : '文本+图像',
    status: STATUS_OPTIONS[i % STATUS_OPTIONS.length],
    precision: PRECISION_OPTIONS[i % PRECISION_OPTIONS.length],
    deployment: DEPLOYMENT_OPTIONS[i % DEPLOYMENT_OPTIONS.length],
  }
})

type ColumnKey =
  | 'modelId'
  | 'modelName'
  | 'taskType'
  | 'paramScale'
  | 'modelFunctions'
  | 'baseModel'
  | 'provider'
  | 'contentElement'

const COLUMN_LABELS: Record<ColumnKey, string> = {
  modelId: '模型ID',
  modelName: '模型名称',
  taskType: '任务类型',
  paramScale: '参数规模',
  modelFunctions: '模型功能',
  baseModel: '基础模型',
  provider: '服务商',
  contentElement: '内容元素',
}

const DEFAULT_VISIBLE: Record<ColumnKey, boolean> = {
  modelId: true,
  modelName: true,
  taskType: true,
  paramScale: true,
  modelFunctions: true,
  baseModel: true,
  provider: true,
  contentElement: true,
}

type FilterSets = {
  providers: Set<string>
  statuses: Set<string>
  taskTypes: Set<string>
  paramScales: Set<string>
  precisions: Set<string>
  deployments: Set<string>
}

const EMPTY_FILTERS: FilterSets = {
  providers: new Set(),
  statuses: new Set(),
  taskTypes: new Set(),
  paramScales: new Set(),
  precisions: new Set(),
  deployments: new Set(),
}

function taskTypeKey(raw: string): string {
  return raw.replace(/^-/, '')
}

function paramScaleKey(raw: string): string {
  return raw.replace(/^-/, '')
}

function filterRows(rows: Row[], search: string, f: FilterSets): Row[] {
  const q = search.trim().toLowerCase()
  return rows.filter(row => {
    if (q) {
      const hit =
        row.modelId.toLowerCase().includes(q) || row.modelName.toLowerCase().includes(q)
      if (!hit) return false
    }
    if (f.providers.size > 0 && !f.providers.has(row.provider)) return false
    if (f.statuses.size > 0 && !f.statuses.has(row.status)) return false
    if (f.taskTypes.size > 0 && !f.taskTypes.has(taskTypeKey(row.taskType))) return false
    if (f.paramScales.size > 0 && !f.paramScales.has(paramScaleKey(row.paramScale))) {
      return false
    }
    if (f.precisions.size > 0 && !f.precisions.has(row.precision)) return false
    if (f.deployments.size > 0 && !f.deployments.has(row.deployment)) return false
    return true
  })
}

function countWhere(rows: Row[], pred: (r: Row) => boolean): number {
  return rows.filter(pred).length
}

function toggleSet<T>(prev: Set<T>, v: T): Set<T> {
  const next = new Set(prev)
  if (next.has(v)) next.delete(v)
  else next.add(v)
  return next
}

function groupByProvider(rows: Row[]): { provider: string; rows: Row[] }[] {
  const map = new Map<string, Row[]>()
  for (const r of rows) {
    const list = map.get(r.provider) ?? []
    list.push(r)
    map.set(r.provider, list)
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'))
    .map(([provider, groupRows]) => ({ provider, rows: groupRows }))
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

type FilterSectionId =
  | 'provider'
  | 'status'
  | 'task'
  | 'param'
  | 'precision'
  | 'deployment'

function FilterCollapsibleSection({
  title,
  open,
  onOpenChange,
  children,
}: {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <Collapsible open={open} onOpenChange={onOpenChange} className="w-full border-b border-zinc-200">
      <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
        <span className="text-xs font-semibold text-zinc-800">{title}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 px-3 pb-2 data-[state=closed]:animate-none">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

type CheckboxRowProps = {
  id: string
  label: string
  checked: boolean
  onCheckedChange: (v: boolean) => void
}

function FilterCheckboxRow({ id, label, checked, onCheckedChange }: CheckboxRowProps) {
  return (
    <label className="flex h-6 cursor-pointer items-center gap-3">
      <Checkbox id={id} checked={checked} onCheckedChange={v => onCheckedChange(v === true)} />
      <span className="text-sm leading-5 text-zinc-500">{label}</span>
    </label>
  )
}

type SidebarProps = {
  search: string
  onSearchChange: (v: string) => void
  providerGroup: boolean
  onProviderGroupChange: (v: boolean) => void
  filters: FilterSets
  setFilters: React.Dispatch<React.SetStateAction<FilterSets>>
  facetRows: Row[]
  onClear: () => void
  onOpenColumns: () => void
}

function ModelGatewayFilterSidebar({
  search,
  onSearchChange,
  providerGroup,
  onProviderGroupChange,
  filters,
  setFilters,
  facetRows,
  onClear,
  onOpenColumns,
}: SidebarProps) {
  const count = (pred: (r: Row) => boolean) => countWhere(facetRows, pred)

  const [sectionOpen, setSectionOpen] = useState<Record<FilterSectionId, boolean>>({
    provider: true,
    status: true,
    task: true,
    param: true,
    precision: true,
    deployment: true,
  })

  const setSection = (id: FilterSectionId) => (open: boolean) =>
    setSectionOpen(prev => ({ ...prev, [id]: open }))

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-zinc-200 bg-white p-2.5">
      <div className="flex items-center justify-between px-2.5 py-1">
        <span className="text-xs leading-4 text-zinc-500">服务商分组</span>
        <Switch
          checked={providerGroup}
          onCheckedChange={onProviderGroupChange}
          aria-label="服务商分组"
        />
      </div>

      <div className="relative shrink-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          placeholder="搜索模型"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="h-9 rounded-lg border-0 bg-zinc-50 pl-9 text-sm placeholder:text-zinc-400"
        />
      </div>

      <FilterCollapsibleSection
        title="服务商"
        open={sectionOpen.provider}
        onOpenChange={setSection('provider')}
      >
        {PROVIDER_OPTIONS.map(p => (
          <FilterCheckboxRow
            key={p}
            id={`p-${p}`}
            label={`${p}（${count(r => r.provider === p)}）`}
            checked={filters.providers.has(p)}
            onCheckedChange={() =>
              setFilters(prev => ({ ...prev, providers: toggleSet(prev.providers, p) }))
            }
          />
        ))}
      </FilterCollapsibleSection>

      <FilterCollapsibleSection
        title="状态"
        open={sectionOpen.status}
        onOpenChange={setSection('status')}
      >
        {STATUS_OPTIONS.map(s => (
          <FilterCheckboxRow
            key={s}
            id={`s-${s}`}
            label={`${s}（${count(r => r.status === s)}）`}
            checked={filters.statuses.has(s)}
            onCheckedChange={() =>
              setFilters(prev => ({ ...prev, statuses: toggleSet(prev.statuses, s) }))
            }
          />
        ))}
      </FilterCollapsibleSection>

      <FilterCollapsibleSection
        title="任务类型"
        open={sectionOpen.task}
        onOpenChange={setSection('task')}
      >
        {TASK_OPTIONS.map(t => (
          <FilterCheckboxRow
            key={t}
            id={`t-${t}`}
            label={`${t}（${count(r => taskTypeKey(r.taskType) === t)}）`}
            checked={filters.taskTypes.has(t)}
            onCheckedChange={() =>
              setFilters(prev => ({ ...prev, taskTypes: toggleSet(prev.taskTypes, t) }))
            }
          />
        ))}
      </FilterCollapsibleSection>

      <FilterCollapsibleSection
        title="参数规模"
        open={sectionOpen.param}
        onOpenChange={setSection('param')}
      >
        {PARAM_OPTIONS.map(z => (
          <FilterCheckboxRow
            key={z}
            id={`z-${z}`}
            label={`${z}（${count(r => paramScaleKey(r.paramScale) === z)}）`}
            checked={filters.paramScales.has(z)}
            onCheckedChange={() =>
              setFilters(prev => ({ ...prev, paramScales: toggleSet(prev.paramScales, z) }))
            }
          />
        ))}
      </FilterCollapsibleSection>

      <FilterCollapsibleSection
        title="支持精度"
        open={sectionOpen.precision}
        onOpenChange={setSection('precision')}
      >
        {PRECISION_OPTIONS.map(q => (
          <FilterCheckboxRow
            key={q}
            id={`q-${q}`}
            label={`${q}（${count(r => r.precision === q)}）`}
            checked={filters.precisions.has(q)}
            onCheckedChange={() =>
              setFilters(prev => ({ ...prev, precisions: toggleSet(prev.precisions, q) }))
            }
          />
        ))}
      </FilterCollapsibleSection>

      <FilterCollapsibleSection
        title="模型部署"
        open={sectionOpen.deployment}
        onOpenChange={setSection('deployment')}
      >
        {DEPLOYMENT_OPTIONS.map(d => (
          <FilterCheckboxRow
            key={d}
            id={`d-${d}`}
            label={`${d}（${count(r => r.deployment === d)}）`}
            checked={filters.deployments.has(d)}
            onCheckedChange={() =>
              setFilters(prev => ({ ...prev, deployments: toggleSet(prev.deployments, d) }))
            }
          />
        ))}
      </FilterCollapsibleSection>

      <div className="space-y-2 px-3 py-2">
        <button
          type="button"
          className="block w-full rounded-lg text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
          onClick={() => toast.info('添加模型功能即将上线')}
        >
          添加模型
        </button>
        <button
          type="button"
          className="block w-full rounded-lg text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
          onClick={() => {
            setSectionOpen({
              provider: true,
              status: true,
              task: true,
              param: true,
              precision: true,
              deployment: true,
            })
            onClear()
          }}
        >
          清空条件
        </button>
        <button
          type="button"
          className="block w-full rounded-lg text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
          onClick={onOpenColumns}
        >
          自定义列
        </button>
      </div>
    </aside>
  )
}

export function ModelGatewayPage() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState('')
  const [providerGroup, setProviderGroup] = useState(false)
  const [filters, setFilters] = useState<FilterSets>(EMPTY_FILTERS)
  const [visible, setVisible] = useState<Record<ColumnKey, boolean>>({ ...DEFAULT_VISIBLE })
  const [columnsOpen, setColumnsOpen] = useState(false)

  const facetRows = MOCK_ROWS
  const filteredRows = useMemo(
    () => filterRows(MOCK_ROWS, search, filters),
    [search, filters],
  )

  const filterKey = useMemo(
    () =>
      JSON.stringify({
        search,
        providers: [...filters.providers].sort(),
        statuses: [...filters.statuses].sort(),
        taskTypes: [...filters.taskTypes].sort(),
        paramScales: [...filters.paramScales].sort(),
        precisions: [...filters.precisions].sort(),
        deployments: [...filters.deployments].sort(),
      }),
    [search, filters],
  )

  useEffect(() => {
    setPage(1)
  }, [filterKey])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    setPage(p => Math.min(p, totalPages))
  }, [totalPages])

  const safePage = Math.min(page, totalPages)
  const pageSlice = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)
  const tableGroups = providerGroup ? groupByProvider(pageSlice) : [{ provider: '', rows: pageSlice }]

  const pageItems = buildPageList(safePage, totalPages)

  const visibleKeys = (Object.keys(COLUMN_LABELS) as ColumnKey[]).filter(k => visible[k])
  const colSpanGroup = 1 + visibleKeys.length

  const clearFilters = () => {
    setSearch('')
    setFilters({
      providers: new Set(),
      statuses: new Set(),
      taskTypes: new Set(),
      paramScales: new Set(),
      precisions: new Set(),
      deployments: new Set(),
    })
    setPage(1)
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 bg-white">
      <ModelGatewayFilterSidebar
        search={search}
        onSearchChange={setSearch}
        providerGroup={providerGroup}
        onProviderGroupChange={setProviderGroup}
        filters={filters}
        setFilters={setFilters}
        facetRows={facetRows}
        onClear={clearFilters}
        onOpenColumns={() => setColumnsOpen(true)}
      />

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
        {/* 单一滚动容器：横纵同一区域，避免嵌套 overflow 裁切最后一列 */}
        <div className="min-h-0 min-w-0 flex-1 overflow-auto pr-2">
          <table className="w-max min-w-full border-collapse text-left [word-break:break-word]">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="sticky top-0 z-10 w-8 min-w-[32px] bg-zinc-50 px-2 py-3">
                    <Checkbox aria-label="全选" />
                  </th>
                  {visibleKeys.map((key, colIdx) => {
                    const isLastCol = colIdx === visibleKeys.length - 1
                    return (
                      <th
                        key={key}
                        className={cn(
                          'sticky top-0 z-10 bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900',
                          key === 'modelId' ? 'min-w-[240px]' : 'min-w-[12rem]',
                          isLastCol && 'pe-5',
                        )}
                      >
                        {COLUMN_LABELS[key]}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {tableGroups.map(group => (
                  <Fragment key={group.provider || 'page'}>
                    {providerGroup && group.provider ? (
                      <tr className="bg-zinc-50">
                        <td
                          colSpan={colSpanGroup}
                          className="break-words px-4 py-2 text-sm font-medium text-zinc-800"
                        >
                          服务商：{group.provider}
                        </td>
                      </tr>
                    ) : null}
                    {group.rows.map(row => (
                      <tr key={row.modelId} className="bg-white hover:bg-zinc-50">
                        <td className="min-h-[38px] w-8 min-w-[32px] px-2 py-3 align-top">
                          <Checkbox aria-label={`选择 ${row.modelName}`} />
                        </td>
                        {visibleKeys.map((col, colIdx) => {
                          const isLastCol = colIdx === visibleKeys.length - 1
                          const cellPad = cn('px-4 py-3 align-top', isLastCol && 'pe-5')
                          const cellText = cn(
                            cellPad,
                            'text-sm font-normal leading-5 text-zinc-500 [overflow-wrap:anywhere]',
                          )
                          if (col === 'modelId') {
                            return (
                              <td
                                key={col}
                                className={cn(cellText, 'min-w-[240px] break-all font-mono')}
                              >
                                {row.modelId}
                              </td>
                            )
                          }
                          if (col === 'modelName') {
                            return (
                              <td key={col} className={cn(cellText, 'min-w-[12rem]')}>
                                {row.modelName}
                              </td>
                            )
                          }
                          if (col === 'taskType') {
                            return (
                              <td key={col} className={cn(cellText, 'min-w-[12rem]')}>
                                {row.taskType}
                              </td>
                            )
                          }
                          if (col === 'paramScale') {
                            return (
                              <td key={col} className={cn(cellText, 'min-w-[12rem]')}>
                                {row.paramScale}
                              </td>
                            )
                          }
                          if (col === 'modelFunctions') {
                            return (
                              <td
                                key={col}
                                className={cn(
                                  'min-h-[38px] min-w-[12rem] px-2 py-3 align-top',
                                  isLastCol && 'pe-5',
                                )}
                              >
                                <div className="flex min-w-0 flex-wrap items-start gap-2">
                                  {row.modelFunctions.map(tag => (
                                    <Badge
                                      key={tag}
                                      variant="outline"
                                      className="max-w-full shrink whitespace-normal break-words border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-normal leading-snug text-zinc-600 [overflow-wrap:anywhere] overflow-visible"
                                    >
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </td>
                            )
                          }
                          if (col === 'baseModel') {
                            return (
                              <td key={col} className={cn(cellText, 'min-w-[12rem]')}>
                                {row.baseModel}
                              </td>
                            )
                          }
                          if (col === 'provider') {
                            return (
                              <td key={col} className={cn(cellText, 'min-w-[12rem]')}>
                                {row.provider}
                              </td>
                            )
                          }
                          return (
                            <td key={col} className={cn(cellText, 'min-w-[12rem]')}>
                              {row.contentElement}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </Fragment>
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
  )
}
