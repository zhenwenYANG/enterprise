import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '@/app/components/ui/utils'

/** 与主趋势图一致的 shades；图例：输入 = stroke2/fill2，输出 = stroke/fill */
const BAR_IN = {
  fill: 'rgba(170, 204, 255, 0.7)',
  stroke: 'rgb(63, 141, 255)',
}
const BAR_OUT = {
  fill: 'rgba(191, 222, 255, 0.7)',
  stroke: 'rgb(142, 197, 255)',
}

const MONTH_LABELS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
] as const

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n))
}

function buildMonthlyBarSeries(seed: number) {
  return MONTH_LABELS.map((month, i) => {
    const t = i / 11
    const 输入 =
      3.2 +
      Math.sin((i + seed) * 0.65) * 2.6 +
      Math.sin(i * 1.15 + seed * 0.3) * 1.35 +
      Math.sin(t * Math.PI * 5) * 0.85
    const 输出 =
      2.6 +
      Math.cos((i + seed * 0.7) * 0.58) * 2.2 +
      Math.sin(i * 0.95 + seed) * 1.4 +
      Math.cos(t * Math.PI * 4.5) * 0.75
    return {
      month,
      输入: clamp(输入, 0.35, 9.85),
      输出: clamp(输出, 0.25, 9.65),
    }
  })
}

export type DashboardMiniBarCardProps = {
  title: string
  /** 不同卡片用不同种子，柱状起伏略有差异 */
  seriesIndex?: number
  className?: string
  /** 选中：浅蓝底 + 蓝描边；未选中：白底 + 灰描边（数据与图表一致，仅壳样式不同） */
  isSelected?: boolean
  onClick?: () => void
}

/**
 * 小卡片：Figma 2266:11267。选中：#eff6ff + 0.5px blue-500 边框；未选中：白底 + zinc 边框；柱图数据一致。
 */
export function DashboardMiniBarCard({
  title,
  seriesIndex = 0,
  className,
  isSelected,
  onClick,
}: DashboardMiniBarCardProps) {
  const data = useMemo(() => buildMonthlyBarSeries(seriesIndex * 2.17), [seriesIndex])

  const shellClass = cn(
    'box-border flex flex-col gap-1.5 rounded-[10px] px-3 py-2 shadow-none',
    isSelected
      ? 'border-[0.5px] border-blue-500 bg-[#eff6ff]'
      : 'border-[0.5px] border-zinc-200 bg-white',
    onClick && 'cursor-pointer transition-colors hover:brightness-[0.995]',
    onClick && !isSelected && 'hover:bg-zinc-50',
    onClick && isSelected && 'hover:bg-[#e8f2ff]',
    className,
  )

  const inner = (
    <>
      <div className="flex w-full min-w-0 items-center justify-between gap-2">
        <p className="min-w-0 max-w-[180px] truncate text-xs leading-4 text-[#404040]">{title}</p>
        <div className="flex shrink-0 items-center gap-4">
          <div className="flex items-center gap-1">
            <span
              className="size-2 shrink-0 rounded-[2px] bg-blue-400"
              aria-hidden
            />
            <span className="whitespace-nowrap text-xs leading-4 text-zinc-500">输入</span>
          </div>
          <div className="flex items-center gap-1">
            <span
              className="size-2 shrink-0 rounded-[2px] bg-blue-200"
              aria-hidden
            />
            <span className="whitespace-nowrap text-xs leading-4 text-zinc-500">输出</span>
          </div>
        </div>
      </div>

      <div className="h-[166px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 2, right: 4, left: 0, bottom: 2 }}
            barGap={2}
            barCategoryGap="10%"
          >
            <CartesianGrid stroke="#e5e5e5" vertical={false} strokeDasharray="0" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 9, fill: '#737373' }}
              axisLine={false}
              tickLine={false}
              interval={0}
              height={28}
            />
            <YAxis
              domain={[0, 10]}
              ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
              tick={{ fontSize: 9, fill: '#737373' }}
              axisLine={false}
              tickLine={false}
              width={22}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.35)' }}
              contentStyle={{
                borderRadius: 8,
                border: '1px solid #e5e5e5',
                fontSize: 11,
                padding: '6px 8px',
              }}
              labelStyle={{ color: '#737373' }}
            />
            <Bar
              dataKey="输入"
              name="输入"
              fill={BAR_IN.fill}
              stroke={BAR_IN.stroke}
              strokeWidth={1}
              radius={[2, 2, 0, 0]}
              maxBarSize={14}
              isAnimationActive={false}
            />
            <Bar
              dataKey="输出"
              name="输出"
              fill={BAR_OUT.fill}
              stroke={BAR_OUT.stroke}
              strokeWidth={1}
              radius={[2, 2, 0, 0]}
              maxBarSize={14}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        className={cn(
          shellClass,
          // theme.css 里 button 默认 text-base，会改变整卡字号/行高，与 div 不一致
          'w-full min-w-0 text-left font-normal text-xs leading-normal',
        )}
        onClick={onClick}
      >
        {inner}
      </button>
    )
  }

  return <div className={shellClass}>{inner}</div>
}
