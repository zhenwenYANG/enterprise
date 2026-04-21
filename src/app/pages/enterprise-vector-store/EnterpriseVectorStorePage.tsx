import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  MoreHorizontal,
  Search,
  User,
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
import { Switch } from '@/app/components/ui/switch'
import { cn } from '@/app/components/ui/utils'
import { FileGraphWorkspace, type KnowledgeFileContext } from './FileGraphWorkspace'
import { MOCK_VECTOR_FILES, type VectorFileRow } from './vectorStoreMockData'

const MOCK_ROWS = MOCK_VECTOR_FILES

const OWNER_OPTIONS = [
  '杨晋磊（研发部）',
  '杨振文（研发部）',
  '赵敏（研发部）',
  '顾杰',
  '杨正文',
] as const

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

export function EnterpriseVectorStorePage() {
  const [fileGraph, setFileGraph] = useState(false)
  const [knowledgeFile, setKnowledgeFile] = useState<KnowledgeFileContext | null>(null)

  useEffect(() => {
    if (!fileGraph) setKnowledgeFile(null)
  }, [fileGraph])
  const [searchApp, setSearchApp] = useState('')
  const [ownerSearch, setOwnerSearch] = useState('')
  const [ownerPick, setOwnerPick] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(OWNER_OPTIONS.map(o => [o, false])),
  )
  const [archiveA, setArchiveA] = useState(false)
  const [archiveB, setArchiveB] = useState(false)
  const [statusOn, setStatusOn] = useState(false)
  const [statusOff, setStatusOff] = useState(false)
  const [scope1, setScope1] = useState(false)
  const [scope2, setScope2] = useState(false)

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

  const openKnowledgeGraph = (row: VectorFileRow) => {
    setKnowledgeFile({
      fileId: row.id,
      fileName: row.fileName,
      segmentMode: row.segmentMode,
    })
    setFileGraph(true)
  }

  const clearFilters = () => {
    setSearchApp('')
    setOwnerSearch('')
    setOwnerPick(Object.fromEntries(OWNER_OPTIONS.map(o => [o, false])))
    setArchiveA(false)
    setArchiveB(false)
    setStatusOn(false)
    setStatusOff(false)
    setScope1(false)
    setScope2(false)
    toast.success('已清空条件')
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-h-0 flex-col bg-white lg:flex-row">
      <aside className="flex w-[280px] shrink-0 flex-col border-r border-zinc-200 bg-white min-h-0 max-h-full">
        <div className="flex flex-col gap-2.5 p-2.5">
          <div className="flex h-6 items-center justify-between px-2.5">
            <span className="text-xs leading-4 text-zinc-500">文件图谱</span>
            <Switch checked={fileGraph} onCheckedChange={setFileGraph} className="scale-90" />
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={searchApp}
              onChange={e => setSearchApp(e.target.value)}
              placeholder="搜索应用"
              className="h-9 rounded-lg border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm placeholder:text-zinc-400"
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-0 overflow-y-auto border-t border-zinc-200">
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
            <FilterSidebarTitle>归档目录</FilterSidebarTitle>
            <div className="flex flex-col gap-1">
              <FilterCheckboxRow label="养护知识库（50）" checked={archiveA} onCheckedChange={setArchiveA} />
              <FilterCheckboxRow label="桥梁知识库（50）" checked={archiveB} onCheckedChange={setArchiveB} />
            </div>
          </div>

          <div className="border-b border-zinc-200 py-2">
            <FilterSidebarTitle>状态</FilterSidebarTitle>
            <div className="flex flex-col gap-1">
              <FilterCheckboxRow label="启用（50）" checked={statusOn} onCheckedChange={setStatusOn} />
              <FilterCheckboxRow label="下线（50）" checked={statusOff} onCheckedChange={setStatusOff} />
            </div>
          </div>

          <div className="border-b border-zinc-200 py-2">
            <FilterSidebarTitle>范围</FilterSidebarTitle>
            <div className="flex flex-col gap-1">
              <FilterCheckboxRow label="分组1" checked={scope1} onCheckedChange={setScope1} />
              <FilterCheckboxRow label="分组2" checked={scope2} onCheckedChange={setScope2} />
            </div>
          </div>

          <div className="flex flex-col gap-1 px-3 py-2">
            <Button
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={() => toast.message('分段配置', { description: '将对接嵌入模型、分段方式与云盘存放设置。' })}
            >
              分段配置（配置嵌入模型，分段方式，云盘存放）
            </Button>
            <Button
              variant="ghost"
              className="h-auto justify-start px-0 py-1.5 text-sm font-normal text-zinc-900 hover:bg-transparent hover:text-zinc-900"
              onClick={() => toast.message('上传文件')}
            >
              上传文件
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
        {fileGraph ? (
          <FileGraphWorkspace
            knowledgeFile={knowledgeFile}
            onCloseKnowledge={() => setKnowledgeFile(null)}
          />
        ) : (
          <>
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
                    文件ID
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    文件名称
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    归档目录
                  </th>
                  <th className="min-w-[238px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    文件摘要
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    分段模式
                  </th>
                  <th className="w-[100px] min-w-[100px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    所有者
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    工作区
                  </th>
                  <th className="min-w-[210px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    最后修改
                  </th>
                  <th className="min-w-[120px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {visibleRows.map(r => (
                  <tr
                    key={r.id}
                    className="bg-white hover:bg-zinc-50"
                    onDoubleClick={() => openKnowledgeGraph(r)}
                  >
                    <td className="w-8 px-2 py-3">
                      <Checkbox
                        checked={rowSelection.has(r.id)}
                        onCheckedChange={v => toggleRow(r.id, v === true)}
                        className="size-4"
                        aria-label={`选择 ${r.id}`}
                      />
                    </td>
                    <td className="min-w-[200px] max-w-[280px] px-4 py-3 align-top font-mono text-sm font-normal leading-5 text-zinc-500 break-all whitespace-normal">
                      {r.id}
                    </td>
                    <td className="min-w-[210px] max-w-[320px] px-4 py-3 align-top text-sm font-normal leading-5 text-zinc-500 break-words whitespace-normal">
                      <Link
                        to={`/enterprise-vector-store/file/${encodeURIComponent(r.id)}`}
                        className="text-zinc-900 underline-offset-2 hover:underline"
                        onClick={e => e.stopPropagation()}
                      >
                        {r.fileName}
                      </Link>
                    </td>
                    <td className="min-w-[120px] px-4 py-3 align-top text-sm font-normal leading-5 text-zinc-500 whitespace-normal">
                      {r.archiveDir}
                    </td>
                    <td className="min-w-[238px] max-w-[420px] px-4 py-3 align-top text-sm font-normal leading-5 text-zinc-500 break-words whitespace-normal">
                      {r.summary}
                    </td>
                    <td className="min-w-[120px] px-4 py-3 align-top text-sm font-normal leading-5 text-zinc-500 whitespace-normal">
                      {r.segmentMode}
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700"
                        title="所有者"
                      >
                        {r.ownerInitial}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 text-sm font-normal leading-5 text-zinc-500">权限分组</span>
                        <div className="flex -space-x-2">
                          {[0, 1, 2].map(j => (
                            <div
                              key={j}
                              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-zinc-200 to-zinc-300 text-[10px] font-medium text-zinc-700"
                            >
                              <User className="h-3.5 w-3.5 text-zinc-600" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="min-w-[180px] px-4 py-3 align-top font-mono text-sm font-normal leading-5 text-zinc-500 whitespace-normal break-all">
                      {r.lastModified}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <button
                        type="button"
                        className="text-sm font-normal text-zinc-900 underline-offset-2 hover:underline"
                        onClick={e => {
                          e.stopPropagation()
                          openKnowledgeGraph(r)
                        }}
                      >
                        知识图库
                      </button>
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
          </>
        )}
      </div>
    </div>
  )
}
