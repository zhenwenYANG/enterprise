import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, ThumbsDown, ThumbsUp } from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { cn } from '@/app/components/ui/utils'

/** 与 Figma 输出列示例一致 */
const OUTPUT_SNIPPET = `[  { "item": "你好", "criteria": ["表达的清晰度",`

const TOTAL_ROWS = 1200

const TH_BASE =
  'sticky top-0 z-10 h-[38px] border-b border-zinc-200 bg-zinc-50 px-2 py-3 text-left text-base font-medium leading-6 text-zinc-900'

const TD_BASE =
  'h-[38px] border-b border-zinc-200 px-2 py-3 align-middle text-sm font-normal leading-5 text-zinc-500'

type VoteState = 'none' | 'like' | 'dislike'

function voteForRow(globalIndex: number): VoteState {
  if (globalIndex === 0) return 'like'
  if (globalIndex === 4) return 'dislike'
  return 'none'
}

function VoteCell({ vote }: { vote: VoteState }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={cn(
          'inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-normal transition-colors',
          vote === 'like'
            ? 'border border-green-200 bg-lime-100 text-green-800'
            : 'border border-transparent bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80',
        )}
      >
        <ThumbsUp className="h-3 w-3 shrink-0" aria-hidden />
        赞
      </button>
      <button
        type="button"
        className={cn(
          'inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-normal transition-colors',
          vote === 'dislike'
            ? 'border border-red-600 bg-red-500 text-white hover:bg-red-600'
            : 'border border-transparent bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80',
        )}
      >
        <ThumbsDown className="h-3 w-3 shrink-0" aria-hidden />
        踩
      </button>
    </div>
  )
}

function buildPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const pages: (number | 'ellipsis')[] = []
  if (current <= 3) {
    pages.push(1, 2, 3, 'ellipsis', total)
  } else if (current >= total - 2) {
    pages.push(1, 'ellipsis', total - 2, total - 1, total)
  } else {
    pages.push(1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total)
  }
  return pages
}

export function EvaluationDatasetDetailTableSection() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)

  const totalPages = Math.max(1, Math.ceil(TOTAL_ROWS / pageSize))

  useEffect(() => {
    setPage(p => Math.min(p, totalPages))
  }, [totalPages])

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize
    const count = Math.min(pageSize, TOTAL_ROWS - start)
    return Array.from({ length: count }, (_, i) => {
      const globalIndex = start + i
      const score = (2.3 + globalIndex * 0.7).toFixed(1)
      return {
        key: `r-${globalIndex}`,
        globalIndex,
        input: '你好',
        vote: voteForRow(globalIndex),
        score,
      }
    })
  }, [page, pageSize])

  const pageNumbers = useMemo(() => buildPageList(page, totalPages), [page, totalPages])

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <div className="min-h-0 flex-1 overflow-auto p-2.5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1017px] border-collapse text-left">
            <thead>
              <tr>
                <th className={cn(TH_BASE, 'w-8')}>
                  <Checkbox aria-label="全选" />
                </th>
                <th className={cn(TH_BASE, 'w-[240px]')}>输入</th>
                <th className={cn(TH_BASE, 'w-[210px]')}>输出</th>
                <th className={cn(TH_BASE, 'w-[210px]')}>人工赞评</th>
                <th className={cn(TH_BASE, 'min-w-[325px]')}>标准评估</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map(row => (
                <tr key={row.key} className="bg-white hover:bg-zinc-50">
                  <td className={TD_BASE} onClick={e => e.stopPropagation()}>
                    <Checkbox aria-label={`选择第 ${row.globalIndex + 1} 行`} />
                  </td>
                  <td className={cn(TD_BASE, 'max-w-[240px] truncate')}>{row.input}</td>
                  <td className={cn(TD_BASE, 'max-w-[210px] font-mono text-sm leading-5')}>
                    <span className="line-clamp-2 whitespace-pre-wrap break-all">{OUTPUT_SNIPPET}</span>
                  </td>
                  <td className={cn(TD_BASE, 'w-[210px]')}>
                    <VoteCell vote={row.vote} />
                  </td>
                  <td className={cn(TD_BASE, 'min-w-[325px] tabular-nums')}>{row.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-zinc-200 bg-white p-3">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50 disabled:opacity-50"
            aria-label="上一页"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50 disabled:opacity-50"
            aria-label="下一页"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {pageNumbers.map((item, idx) =>
            item === 'ellipsis' ? (
              <span
                key={`e-${idx}`}
                className="flex h-9 min-w-9 items-center justify-center text-sm text-zinc-500"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                className={cn(
                  'flex h-9 min-w-[34px] items-center justify-center rounded-lg px-2 text-sm text-zinc-700',
                  page === item ? 'bg-zinc-900 font-medium text-white' : 'hover:bg-zinc-50',
                )}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 sm:gap-3">
          <span className="text-xs text-zinc-500">
            共计 {TOTAL_ROWS} 行数据，每页
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={v => {
              setPageSize(Number(v))
              setPage(1)
            }}
          >
            <SelectTrigger
              size="sm"
              className="h-8 w-[4.5rem] border-zinc-200 bg-white text-xs text-zinc-700 shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
