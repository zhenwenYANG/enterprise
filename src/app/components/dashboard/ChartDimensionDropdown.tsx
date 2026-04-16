import { ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu'
import { cn } from '@/app/components/ui/utils'

/** Figma 2322:16139 — 切换图表维度：主标题 + 说明 + 右侧词元 */
export const CHART_DIMENSION_OPTIONS = [
  {
    id: 'users',
    label: '用户',
    description: '用户从客户端发起的统计',
    tokens: '1,000 词元',
    triggerSuffix: '（1,000）',
  },
  {
    id: 'service',
    label: '服务',
    description: '请求第三方服务的统计',
    tokens: '1,000 词元',
    triggerSuffix: '（1,000）',
  },
  {
    id: 'apikey',
    label: 'API Key',
    description: '分发给业务系统的统计',
    tokens: '1,000 词元',
    triggerSuffix: '（1,000）',
  },
] as const

export type ChartDimensionId = (typeof CHART_DIMENSION_OPTIONS)[number]['id']

export type ChartDimensionDropdownProps = {
  value: ChartDimensionId
  onValueChange: (id: ChartDimensionId) => void
  className?: string
}

/**
 * 顶部「维度」选择：下拉面板样式对齐 Figma Command 卡片（白底、细边框、圆角 xl、轻阴影）。
 */
export function ChartDimensionDropdown({
  value,
  onValueChange,
  className,
}: ChartDimensionDropdownProps) {
  const current =
    CHART_DIMENSION_OPTIONS.find(o => o.id === value) ?? CHART_DIMENSION_OPTIONS[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex h-9 w-[180px] shrink-0 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-left text-sm text-zinc-900 shadow-none outline-none transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-900/20',
            className,
          )}
        >
          <span className="truncate">
            {current.label}
            {current.triggerSuffix}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={4}
        className={cn(
          'w-[min(calc(100vw-2rem),360px)] rounded-xl border-[0.5px] border-zinc-300 bg-white p-1.5 shadow-sm',
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
        )}
      >
        {CHART_DIMENSION_OPTIONS.map(opt => (
          <DropdownMenuItem
            key={opt.id}
            onSelect={() => onValueChange(opt.id)}
            className={cn(
              'flex cursor-pointer items-start gap-2 rounded-md px-2 py-2 text-left outline-none',
              'focus:bg-zinc-50 data-[highlighted]:bg-zinc-50',
              value === opt.id && 'bg-zinc-50',
            )}
          >
            <div className="w-4 shrink-0 pt-0.5" aria-hidden />
            <div className="min-w-0 flex-1 space-y-0">
              <p className="text-sm font-medium leading-5 text-zinc-900">{opt.label}</p>
              <p className="text-xs font-normal leading-4 text-zinc-500">{opt.description}</p>
            </div>
            <p className="shrink-0 pt-0.5 text-xs font-normal leading-4 text-zinc-500">
              {opt.tokens}
            </p>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
