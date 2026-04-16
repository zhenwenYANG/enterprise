import { useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ShieldAlert } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  type TooltipProps,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '@/app/components/ui/utils'

/** Figma shades：stroke / fill = 上层；stroke 2 / fill 2 = 下层 */
const SHADES = {
  stroke: 'rgb(142, 197, 255)',
  stroke2: 'rgb(63, 141, 255)',
  fill: { r: 191, g: 222, b: 255, a: 0.7 },
  fill2: { r: 170, g: 204, b: 255, a: 0.7 },
} as const

const CHART_PRIMARY = { stroke: SHADES.stroke }
const CHART_SECONDARY = { stroke: SHADES.stroke2 }
const CROSSHAIR = SHADES.stroke2

/** 纯色填充（无纵向渐隐），与设计稿 fill / fill 2 一致 */
const AREA_FILL_PRIMARY = `rgba(${SHADES.fill.r}, ${SHADES.fill.g}, ${SHADES.fill.b}, ${SHADES.fill.a})`
const AREA_FILL_SECONDARY = `rgba(${SHADES.fill2.r}, ${SHADES.fill2.g}, ${SHADES.fill2.b}, ${SHADES.fill2.a})`

export type ThroughputDatum = {
  name: string
  primary: number
  secondary: number
  tokens: number
  messages: number
  sessions: number
  users: number
  p50: number
  p90: number
  eff: number
}

/** X 轴整点刻度（与数据中的 :00 点对齐） */
export const THROUGHPUT_HOUR_TICKS = [
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
] as const

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n))
}

/**
 * 2 分钟一档（与 Figma 截图「密 + 平滑抖动」一致）；仅 t 的正弦叠加，无随机毛刺。
 * monotone 连接，视觉为连续高频起伏。
 */
export function buildThroughputSeries(): ThroughputDatum[] {
  const startMin = 10 * 60
  const endMin = 21 * 60
  const step = 2
  const count = Math.floor((endMin - startMin) / step) + 1
  const out: ThroughputDatum[] = []

  for (let k = 0; k < count; k++) {
    const mins = startMin + k * step
    const h = Math.floor(mins / 60)
    const m = mins % 60
    const name = `${h}:${String(m).padStart(2, '0')}`
    const t = count > 1 ? k / (count - 1) : 0
    const tau = t * Math.PI * 2

    const lunch = t > 0.22 && t < 0.52
    const lunchBell = lunch ? Math.sin(((t - 0.22) / 0.3) * Math.PI) : 0

    const slow = 1.82 + Math.sin(t * Math.PI * 1.88) * 2.32 + lunchBell * 4.12
    const bounce =
      Math.sin(tau * 4.1) * 1.42 +
      Math.sin(tau * 8.4) * 0.82 +
      Math.sin(tau * 15.5) * 0.52 +
      Math.sin(tau * 26) * 0.34 +
      Math.sin(tau * 38) * 0.22 +
      Math.sin(tau * 48) * 0.16 +
      Math.sin(tau * 62) * 0.11 +
      Math.sin(tau * 79) * 0.08

    const primary = clamp(slow + bounce, 0.22, 9.9)

    const bounce2 =
      Math.sin(tau * 4.1 + 1.12) * 1.08 +
      Math.sin(tau * 8.9 + 0.35) * 0.62 +
      Math.sin(tau * 16.2 + 0.65) * 0.38 +
      Math.sin(tau * 27.5) * 0.24 +
      Math.sin(tau * 49) * 0.14 +
      Math.sin(tau * 63) * 0.1

    const secondary = clamp(primary * 0.72 - 0.42 + bounce2 * 0.78, 0.12, 9.35)

    const peakFactor = lunch ? 1.15 : 1
    const tokens = Math.round(
      2_800_000 +
        t * 3_600_000 * peakFactor +
        primary * 195_000 +
        Math.sin(tau * 6) * 320_000,
    )
    const messages = Math.round(5_800 + t * 5_200 + primary * 180 + Math.sin(tau * 5) * 420)
    const sessions = Math.round(5_200 + t * 4_800 + primary * 160 + Math.sin(tau * 4.5) * 380)
    const users = Math.round(
      14 + Math.sin(tau * 3.2) * 5 + primary * 0.48 + (lunch ? 10 : 0),
    )

    const p50 = clamp(1.85 + (1 - primary / 10) * 1.2 + lunchBell * 0.55 + Math.sin(tau * 9) * 0.12, 1.2, 4.5)
    const p90 = clamp(4.2 + (1 - primary / 10) * 3.5 + lunchBell * 2.8 + Math.sin(tau * 7) * 0.28, 3, 12)
    const eff = clamp(22 + primary * 2.1 + lunchBell * 6 + t * 8 + Math.sin(tau * 5) * 2.2, 18, 48)

    out.push({
      name,
      primary,
      secondary,
      tokens,
      messages,
      sessions,
      users,
      p50,
      p90,
      eff,
    })
  }

  return out
}

function formatInt(n: number) {
  return n.toLocaleString('zh-CN')
}

function ChartStatsTooltip({
  active,
  payload,
  label,
}: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload as ThroughputDatum
  return (
    <div className="w-[171px] rounded-lg bg-neutral-700 px-2 py-1 text-[10px] leading-4 text-zinc-50 shadow-none">
      <div className="text-neutral-400">{label}</div>
      <div className="mt-0.5 flex items-center justify-between gap-2 whitespace-nowrap">
        <span className="text-neutral-400">词元数</span>
        <span className="tabular-nums text-zinc-50">{formatInt(row.tokens)}</span>
      </div>
      <div className="flex items-center justify-between gap-2 whitespace-nowrap">
        <span>消息数</span>
        <span className="tabular-nums">{formatInt(row.messages)}</span>
      </div>
      <div className="flex items-center justify-between gap-2 whitespace-nowrap">
        <span>会话数</span>
        <span className="tabular-nums">{formatInt(row.sessions)}</span>
      </div>
      <div className="flex items-center justify-between gap-2 whitespace-nowrap">
        <span>用户数</span>
        <span className="tabular-nums">{formatInt(row.users)}</span>
      </div>
    </div>
  )
}

type CrosshairCursorProps = {
  points?: { x: number; y: number }[]
  payload?: Array<{ value?: number; dataKey?: string }>
  top?: number
  left?: number
  width?: number
  height?: number
}

function ChartCrosshairCursor({
  points,
  payload,
  top = 0,
  left = 0,
  width = 0,
  height = 0,
}: CrosshairCursorProps) {
  if (!points?.length || width <= 0 || height <= 0) return null
  const x = points[0].x
  const primary = payload?.find(p => p.dataKey === 'primary')
  const v = Number(primary?.value)
  const y =
    Number.isFinite(v) && v >= 0 && v <= 10
      ? top + (1 - v / 10) * height
      : (points[0].y + points[1].y) / 2
  return (
    <g className="recharts-tooltip-cursor" pointerEvents="none">
      <line
        x1={x}
        y1={top}
        x2={x}
        y2={top + height}
        stroke={CROSSHAIR}
        strokeWidth={1}
        strokeDasharray="4 4"
      />
      <line
        x1={left}
        y1={y}
        x2={left + width}
        y2={y}
        stroke={CROSSHAIR}
        strokeWidth={1}
        strokeDasharray="4 4"
      />
    </g>
  )
}

function TrackLatencyTooltipPanel({ row }: { row: ThroughputDatum }) {
  return (
    <div className="w-[171px] rounded-lg bg-neutral-700 px-2 py-1 text-[10px] leading-4 text-zinc-50 shadow-none">
      <div className="text-neutral-400">平均输出</div>
      <div className="mt-0.5 flex items-center justify-between gap-2 whitespace-nowrap">
        <span>P50</span>
        <span className="tabular-nums">{row.p50.toFixed(1)} s</span>
      </div>
      <div className="flex items-center justify-between gap-2 whitespace-nowrap">
        <span>P90</span>
        <span className="tabular-nums">{row.p90.toFixed(2)} s</span>
      </div>
      <div className="flex items-center justify-between gap-2 whitespace-nowrap">
        <span>平均效率</span>
        <span className="tabular-nums">{row.eff.toFixed(1)} %</span>
      </div>
    </div>
  )
}

export type DashboardThroughputChartProps = {
  /** 不传则使用内置演示数据 */
  data?: ThroughputDatum[]
  className?: string
  chartHeightClassName?: string
  /** 面积图入场动画（进入页面、父级变更 key 重挂载时会重播） */
  chartAnimationDuration?: number
}

/**
 * 仪表盘主趋势图：双层面积图 + 底部时间轴轨道（悬停轨道展示延迟/效率 Tooltip，与图表 Tooltip 分离）。
 */
const CHART_ANIM_MS = 1000
const CHART_STAGGER_MS = 140

export function DashboardThroughputChart({
  data: dataProp,
  className,
  chartHeightClassName = 'h-[400px]',
  chartAnimationDuration = CHART_ANIM_MS,
}: DashboardThroughputChartProps) {
  const data = useMemo(
    () => dataProp ?? buildThroughputSeries(),
    [dataProp],
  )
  const trackBarRef = useRef<HTMLDivElement>(null)
  const [trackHover, setTrackHover] = useState<{
    idx: number
    left: number
    top: number
  } | null>(null)

  const trackTooltip =
    trackHover && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="pointer-events-none fixed z-[200]"
            style={{
              left: trackHover.left,
              top: trackHover.top,
              transform: 'translate(-50%, calc(-100% - 6px))',
            }}
          >
            <TrackLatencyTooltipPanel row={data[trackHover.idx]} />
          </div>,
          document.body,
        )
      : null

  return (
    <>
    <div
      className={cn(
        'flex flex-col gap-2.5 overflow-hidden rounded-[10px] border-[0.5px] border-zinc-200 py-2.5 shadow-none',
        className,
      )}
    >
      <div className={cn('w-full min-w-0 px-2.5', chartHeightClassName)}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 8, left: 4, bottom: 4 }}>
            <CartesianGrid stroke="#e5e5e5" vertical={false} />
            <XAxis
              dataKey="name"
              ticks={[...THROUGHPUT_HOUR_TICKS]}
              tick={{ fontSize: 12, fill: '#737373' }}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <YAxis
              domain={[0, 10]}
              ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
              tick={{ fontSize: 12, fill: '#737373' }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip
              content={<ChartStatsTooltip />}
              wrapperStyle={{ outline: 'none', zIndex: 50 }}
              contentStyle={{
                background: 'transparent',
                border: 'none',
                boxShadow: 'none',
                padding: 0,
              }}
              cursor={<ChartCrosshairCursor />}
            />
            <Area
              type="monotone"
              dataKey="primary"
              name="primary"
              stroke={CHART_PRIMARY.stroke}
              strokeWidth={1}
              fill={AREA_FILL_PRIMARY}
              fillOpacity={1}
              isAnimationActive
              animationDuration={chartAnimationDuration}
              animationEasing="ease-out"
              animationBegin={0}
            />
            <Area
              type="monotone"
              dataKey="secondary"
              name="secondary"
              stroke={CHART_SECONDARY.stroke}
              strokeWidth={1}
              fill={AREA_FILL_SECONDARY}
              fillOpacity={1}
              isAnimationActive
              animationDuration={chartAnimationDuration}
              animationEasing="ease-out"
              animationBegin={CHART_STAGGER_MS}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex w-full shrink-0 items-center gap-2 px-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-sm p-2">
          <ShieldAlert className="size-4 text-zinc-500" aria-hidden />
        </div>
        <div
          ref={trackBarRef}
          className="relative h-2 min-w-0 flex-1 rounded-xl bg-zinc-200"
          onMouseMove={e => {
            const el = trackBarRef.current
            if (!el) return
            const r = el.getBoundingClientRect()
            const x = e.clientX - r.left
            const ratio = r.width > 0 ? Math.min(1, Math.max(0, x / r.width)) : 0
            const n = data.length
            const idx = n <= 1 ? 0 : Math.min(n - 1, Math.max(0, Math.floor(ratio * n)))
            setTrackHover({
              idx,
              left: r.left + ratio * r.width,
              top: r.top,
            })
          }}
          onMouseLeave={() => setTrackHover(null)}
        >
          <div
            className="pointer-events-none absolute top-0 h-2 w-5 rounded-sm bg-red-600"
            style={{ left: '47.5%', marginLeft: '-10px' }}
          />
          <div
            className="pointer-events-none absolute top-0 h-2 w-5 rounded-sm bg-[#fe9a00]"
            style={{ left: '66.7%', marginLeft: '-10px' }}
          />
        </div>
      </div>
    </div>
    {trackTooltip}
    </>
  )
}
