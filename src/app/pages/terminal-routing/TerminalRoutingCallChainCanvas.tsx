import { cn } from '@/app/components/ui/utils'

/**
 * 调用链示意（Figma node 2434:21672）
 * - 圆：智能体节点
 * - 方：调用工具
 * - 虚线：来自设计稿导出的 Vector 路径
 */
export function TerminalRoutingCallChainCanvas({ className }: { className?: string }) {
  // 与 Figma「table」画板一致的包围盒：min(568,227) → size 474×535
  const vbX = 568
  const vbY = 227
  const vbW = 474
  const vbH = 535

  const agentLarge = { cx: 700 + 121 / 2, cy: 465 + 121 / 2, r: 121 / 2 }
  const agents72: { cx: number; cy: number; r: number }[] = [
    { cx: 821 + 36, cy: 404 + 36, r: 36 },
    { cx: 872 + 36, cy: 572 + 36, r: 36 },
    { cx: 652 + 36, cy: 620 + 36, r: 36 },
    { cx: 785 + 36, cy: 677 + 36, r: 36 },
    { cx: 652 + 36, cy: 359 + 36, r: 36 },
    { cx: 568 + 36, cy: 476 + 36, r: 36 },
  ]
  const agents36Accent = { cx: 803 + 18, cy: 299 + 18, r: 18 }
  const agents36 = [{ cx: 908 + 18, cy: 341 + 18, r: 18 }]

  const tools: { x: number; y: number; s: number }[] = [
    { x: 881, y: 227, s: 27 },
    { x: 710, y: 266, s: 27 },
    { x: 1001, y: 327, s: 27 },
    { x: 1015, y: 499, s: 27 },
    { x: 1014, y: 735, s: 27 },
  ]

  return (
    <div
      className={cn(
        'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white',
        className,
      )}
    >
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-6">
        <svg
          role="img"
          aria-label="终端路由调用链示意：圆为智能体，方块为工具"
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          className="h-full w-full max-h-[min(560px,100%)] max-w-[920px]"
          preserveAspectRatio="xMidYMid meet"
        >
          <title>调用链</title>

          {/* 设计稿中的虚线连接（Vector 1，按稿中 44×77.5 视觉尺寸缩放） */}
          <g transform={`translate(837, 243.5) scale(${44 / 44.5245}, ${77.5 / 78.3366})`}>
            <svg width={44.5245} height={78.3366} viewBox="0 0 44.5245 78.3366" overflow="visible">
              <path
                d="M44.3293 0.460291C38.8293 2.79362 26.5293 9.86029 21.3293 19.4603C14.8293 31.4603 15.3293 48.4603 13.8293 57.9603C12.6293 65.5603 4.32925 74.4603 0.329252 77.9603"
                fill="none"
                stroke="#E5E5E5"
                strokeDasharray="2 2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </g>

          {/* 大圆：主智能体 */}
          <circle
            cx={agentLarge.cx}
            cy={agentLarge.cy}
            r={agentLarge.r}
            className="fill-zinc-100 stroke-zinc-200"
            strokeWidth={1}
          />

          {/* 中等智能体 */}
          {agents72.map((a, i) => (
            <circle
              key={`a72-${i}`}
              cx={a.cx}
              cy={a.cy}
              r={a.r}
              className="fill-zinc-200 stroke-zinc-200"
              strokeWidth={1}
            />
          ))}

          {/* 小圆：高亮智能体（稿中区别于默认灰） */}
          <circle
            cx={agents36Accent.cx}
            cy={agents36Accent.cy}
            r={agents36Accent.r}
            className="fill-[#b4a6a6] stroke-[#a08f8f]"
            strokeWidth={1}
          />

          {agents36.map((a, i) => (
            <circle
              key={`a36-${i}`}
              cx={a.cx}
              cy={a.cy}
              r={a.r}
              className="fill-zinc-200 stroke-zinc-200"
              strokeWidth={1}
            />
          ))}

          {/* 方块：工具 */}
          {tools.map((t, i) => (
            <rect
              key={`tool-${i}`}
              x={t.x}
              y={t.y}
              width={t.s}
              height={t.s}
              className="fill-[#d9d9d9]"
            />
          ))}
        </svg>
      </div>

      <p className="shrink-0 border-t border-zinc-200 px-3 py-2 text-center text-xs leading-4 text-zinc-500">
        圆点表示智能体，方块表示调用工具；虚线为调用关系示意
      </p>
    </div>
  )
}
