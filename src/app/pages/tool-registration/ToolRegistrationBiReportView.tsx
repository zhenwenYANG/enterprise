import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/app/components/ui/avatar'
import { Badge } from '@/app/components/ui/badge'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { cn } from '@/app/components/ui/utils'
import {
  BI_REPORT_ROWS,
  badgeTextForDept,
  type BiReportRow,
} from '@/app/pages/tool-registration/toolRegistrationBiReportMock'

const PAGE_SIZE_OPTIONS = [10, 24, 50] as const

function deptBadgeClass(dept: BiReportRow['workspaceDept']) {
  switch (dept) {
    case 'engineering':
      return 'border-green-200 bg-green-50 text-green-700'
    case 'maintenance':
      return 'border-orange-200 bg-orange-50 text-orange-700'
    case 'management':
      return 'border-zinc-200 bg-zinc-50 text-zinc-600'
    case 'tech':
      return 'border-blue-200 bg-blue-50 text-blue-700'
    default:
      return 'border-zinc-200 bg-zinc-50 text-zinc-600'
  }
}

/** 报表（BI Report）列表 — Figma 2715:50620 */
export function ToolRegistrationBiReportView() {
  const navigate = useNavigate()
  const [pageSize, setPageSize] = useState<number>(24)
  const [page, setPage] = useState(1)
  const allRows = useMemo(() => BI_REPORT_ROWS, [])

  const total = allRows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, pageCount)

  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])
  const pageRows = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return allRows.slice(start, start + pageSize)
  }, [allRows, safePage, pageSize])

  const startIdx = total === 0 ? 0 : (safePage - 1) * pageSize + 1
  const endIdx = total === 0 ? 0 : Math.min(safePage * pageSize, total)

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-white">
      <div className="min-h-0 flex-1 overflow-auto p-2.5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1280px] border-collapse">
            <thead className="sticky top-0 z-10 bg-zinc-50">
              <tr className="border-b border-zinc-200">
                <th className="h-[38px] w-8 px-2 py-0">
                  <Checkbox aria-label="全选" className="size-4" />
                </th>
                <th className="h-[38px] w-[240px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                  报表 ID
                </th>
                <th className="h-[38px] w-[210px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                  报表名称
                </th>
                <th className="h-[38px] min-w-[238px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                  报表描述
                </th>
                <th className="h-[38px] w-[210px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                  所有者
                </th>
                <th className="h-[38px] min-w-[210px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                  工作区
                </th>
                <th className="h-[38px] w-[210px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                  发布时间
                </th>
                <th className="h-[38px] w-[210px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                  最后修改
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {pageRows.map(row => (
                <tr
                  key={row.id}
                  className="cursor-pointer bg-white hover:bg-zinc-50"
                  onClick={() => navigate(`/tool-registration/bi-report/${encodeURIComponent(row.id)}`)}
                >
                  <td className="h-[38px] w-8 px-2 py-0" onClick={e => e.stopPropagation()}>
                    <Checkbox aria-label={`选择 ${row.name}`} className="size-4" />
                  </td>
                  <td className="h-[38px] max-w-[240px] px-4 py-0 font-mono text-sm leading-5 text-zinc-500">
                    <span className="line-clamp-1">{row.id}</span>
                  </td>
                  <td className="h-[38px] max-w-[210px] px-4 py-0 text-sm leading-5 text-zinc-500">
                    <span className="line-clamp-1">{row.name}</span>
                  </td>
                  <td className="h-[38px] max-w-[320px] px-4 py-0 text-sm leading-5 text-zinc-500">
                    <span className="line-clamp-2">{row.description}</span>
                  </td>
                  <td className="h-[38px] px-4 py-0">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-8 border border-zinc-100">
                        <AvatarFallback className="bg-zinc-100 text-xs font-medium text-zinc-600">
                          {row.ownerInitial}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm leading-5 text-zinc-500">{row.ownerName}</span>
                    </div>
                  </td>
                  <td className="h-[38px] px-4 py-0" title={row.workspaceLabel}>
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        className={cn('max-w-[136px] shrink-0 truncate', deptBadgeClass(row.workspaceDept))}
                      >
                        {badgeTextForDept(row.workspaceDept)}
                      </Badge>
                      <div className="flex shrink-0 justify-end -space-x-2">
                        {Array.from({ length: Math.min(row.sharedCount, 3) }, (_, i) => (
                          <Avatar key={i} className="size-8 border-2 border-white">
                            <AvatarFallback className="bg-zinc-200 text-[10px] text-zinc-600">
                              {String.fromCharCode(65 + i)}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {row.sharedCount > 3 ? (
                          <span className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-zinc-100 text-[10px] text-zinc-500">
                            +{row.sharedCount - 3}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="h-[38px] whitespace-nowrap px-4 py-0 text-sm leading-5 text-zinc-500">
                    {row.publishedAt}
                  </td>
                  <td className="h-[38px] whitespace-nowrap px-4 py-0 text-sm leading-5 text-zinc-500">
                    {row.modifiedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-zinc-200 p-3">
        <p className="text-xs text-zinc-500">
          {total === 0 ? '无数据' : `第 ${startIdx}–${endIdx} 条，共 ${total} 条`}
        </p>
        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 border-zinc-200"
            disabled={safePage <= 1}
            aria-label="首页"
            onClick={() => setPage(1)}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 border-zinc-200"
            disabled={safePage <= 1}
            aria-label="上一页"
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[120px] px-2 text-center text-xs tabular-nums text-zinc-600">
            第 {safePage} / {pageCount} 页
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 border-zinc-200"
            disabled={safePage >= pageCount}
            aria-label="下一页"
            onClick={() => setPage(p => Math.min(pageCount, p + 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 border-zinc-200"
            disabled={safePage >= pageCount}
            aria-label="末页"
            onClick={() => setPage(pageCount)}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>

          <Select
            value={String(pageSize)}
            onValueChange={v => {
              setPageSize(Number(v))
              setPage(1)
            }}
          >
            <SelectTrigger className="ml-1 h-8 w-[72px] rounded-lg border-zinc-200 text-xs" aria-label="每页条数">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map(n => (
                <SelectItem key={n} value={String(n)}>
                  {n} 条/页
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
