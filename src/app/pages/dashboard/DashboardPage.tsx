import { useState, type ComponentType, type ReactNode } from 'react'
import { ChevronDown, Server } from 'lucide-react'
import avatarAgentContact1 from '@/assets/images/icons/dashboard/Contact to 1.svg'
import avatarAgentContact2 from '@/assets/images/icons/dashboard/Contact to 2.svg'
import avatarAgentDrone from '@/assets/images/icons/dashboard/drone.svg'
import avatarAgentFinder from '@/assets/images/icons/dashboard/Finder.svg'
import figmaMetricAppWindow from '@/assets/images/icons/dashboard/figma-metric-app-window.svg'
import figmaMetricBoomBox from '@/assets/images/icons/dashboard/figma-metric-boom-box.svg'
import figmaMetricFileBox from '@/assets/images/icons/dashboard/figma-metric-file-box.svg'
import figmaMetricMonitorSmartphone from '@/assets/images/icons/dashboard/figma-metric-monitor-smartphone.svg'
import figmaMetricFinderFace from '@/assets/images/icons/dashboard/figma-metric-finder-face.svg'
import figmaMetricFinderStar from '@/assets/images/icons/dashboard/figma-metric-finder-star.svg'
import figmaMetricStatDivider from '@/assets/images/icons/dashboard/figma-metric-stat-divider.svg'
import figmaSidebarEnterpriseCloud from '@/assets/images/icons/dashboard/figma-sidebar-enterprise-cloud.svg'
import figmaSidebarVectorData from '@/assets/images/icons/dashboard/figma-sidebar-vector-data.svg'
import {
  ChartDimensionDropdown,
  type ChartDimensionId,
  DashboardMiniBarCard,
  DashboardThroughputChart,
} from '@/app/components/dashboard'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Progress } from '@/app/components/ui/progress'
import { cn } from '@/app/components/ui/utils'

const MAIN_TABS = ['词元', '文令', '智能体', '向量库', '工具', '记忆', '消费'] as const

/** 仅「词元」展示下方小图卡与右栏；其余 tab 复用上半部分主趋势图 + 浅灰条占位 */
const TAB_WITH_MINI_CHARTS: (typeof MAIN_TABS)[number] = '词元'
const TIME_RANGES = ['1 小时', '1 天', '1 周', '1 月'] as const

const MINI_CHART_TITLES = [
  '会话和答复',
  '图片生成',
  '联网检索',
  '文件搜索',
  '向量嵌入（embedding）',
  '音频转文字（STT）',
  '文字转音频（TTS）',
  '文字补全',
  '向量检索',
] as const

/** Figma：筛选项行 h-24px，左 label、右值均为 mini/regular */
function FilterStatRow({
  left,
  right,
  rightClassName,
}: {
  left: string
  right: string
  rightClassName?: string
}) {
  return (
    <div className="flex h-6 items-center justify-between gap-2 text-xs font-normal leading-4">
      <span className="min-w-0 truncate text-zinc-500">{left}</span>
      <span className={cn('shrink-0 tabular-nums', rightClassName ?? 'text-zinc-500')}>{right}</span>
    </div>
  )
}

function SidebarDottedRule() {
  return <div className="border-t border-dotted border-zinc-200" />
}

/** Figma 2266:10969 — 左侧栏「服务器」：标签 zinc-500；运行中 emerald-500；故障 orange-500；来源 10px zinc-400 */
function ServerStatusRow({
  label,
  running,
  fault,
}: {
  label: string
  running: string
  fault: string
}) {
  return (
    <div className="flex h-6 items-center justify-between gap-2">
      <span className="min-w-0 truncate text-xs font-normal leading-4 text-zinc-500">{label}</span>
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="whitespace-nowrap text-xs font-normal leading-4 text-emerald-500">{running}</span>
        <span className="h-2 w-px shrink-0 bg-zinc-200" aria-hidden />
        <span className="whitespace-nowrap text-xs font-normal leading-4 text-orange-500">{fault}</span>
      </div>
    </div>
  )
}

function ServerSection() {
  return (
    <div className="border-b-[0.5px] border-zinc-200">
      <div className="flex flex-col gap-1.5 px-3 py-2">
        <div className="flex items-center gap-2">
          <Server className="size-4 shrink-0 text-zinc-600" aria-hidden />
          <p className="min-w-0 flex-1 truncate text-xs font-semibold leading-4 text-zinc-800">服务器</p>
          <p className="shrink-0 text-right text-[10px] leading-5 text-zinc-400">来源：算法中台</p>
        </div>
        <SidebarDottedRule />
        <ServerStatusRow label="企业智能体服务器" running="2 运行中" fault="1 故障" />
        <SidebarDottedRule />
        <ServerStatusRow label="模型推理服务器" running="49 运行中" fault="1 故障" />
        <SidebarDottedRule />
        <ServerStatusRow label="存储服务器" running="4 运行中" fault="1 故障" />
      </div>
    </div>
  )
}

/**
 * Figma 2266:10937 Sidebar Group Label：标题行 + 虚线 + 子行。
 * `iconSrc`：稿内导出的 16×16 矢量（与 lucide 二选一）。
 */
function SidebarFilterSection({
  title,
  icon: Icon,
  iconSrc,
  right,
  children,
}: {
  title: string
  icon?: ComponentType<{ className?: string }>
  iconSrc?: string
  right?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="border-b-[0.5px] border-zinc-200">
      <div className="flex flex-col gap-1.5 px-3 py-2">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {iconSrc != null ? (
              <span className="relative h-4 w-4 shrink-0 overflow-hidden" aria-hidden>
                <img
                  src={iconSrc}
                  alt=""
                  className="size-full max-w-none object-contain"
                  draggable={false}
                />
              </span>
            ) : Icon != null ? (
              <Icon className="size-4 shrink-0 text-zinc-600" aria-hidden />
            ) : null}
            <span className="max-w-[180px] truncate text-xs font-semibold leading-4 text-zinc-800">{title}</span>
          </div>
          {right != null ? <div className="shrink-0">{right}</div> : null}
        </div>
        <SidebarDottedRule />
        {children}
      </div>
    </div>
  )
}

/** Figma 2266:10950 — 五列指标；第 4 列为 Finder 叠图（2270:12218：脸 + 星标点缀，非单张 Finder.svg） */
type SidebarMetricItem =
  | { variant: 'asset'; src: string; value: string }
  | { variant: 'finderLayers'; value: string }

const SIDEBAR_METRIC_ITEMS: readonly SidebarMetricItem[] = [
  { variant: 'asset', src: figmaMetricMonitorSmartphone, value: '20' },
  { variant: 'asset', src: figmaMetricFileBox, value: '6' },
  { variant: 'asset', src: figmaMetricAppWindow, value: '3' },
  { variant: 'finderLayers', value: '5' },
  { variant: 'asset', src: figmaMetricBoomBox, value: '3' },
]

/** Figma 2270:12218 — 16×16 内绝对定位叠放 */
function SidebarMetricFinderIcon() {
  return (
    <div className="relative size-4 shrink-0 overflow-visible" aria-hidden>
      <div className="absolute left-[1.33px] top-[1.33px] z-0 size-[13.333px]">
        <div className="absolute inset-[-3.75%]">
          <img
            src={figmaMetricFinderFace}
            alt=""
            className="block size-full max-w-none"
            draggable={false}
          />
        </div>
      </div>
      <div className="absolute bottom-[8.56px] left-[3.56px] z-10 size-[2.883px]">
        <img
          src={figmaMetricFinderStar}
          alt=""
          className="absolute inset-0 size-full max-w-none"
          draggable={false}
        />
      </div>
    </div>
  )
}

function SidebarMetricDivider() {
  return (
    <div className="relative flex min-h-0 min-w-0 items-center justify-center self-stretch">
      <img
        src={figmaMetricStatDivider}
        alt=""
        className="pointer-events-none block h-px w-full min-w-0 max-w-none"
        draggable={false}
      />
    </div>
  )
}

function SidebarMetricCell({ item }: { item: SidebarMetricItem }) {
  return (
    <button
      type="button"
      className="flex h-6 w-full min-w-0 cursor-pointer items-center justify-between gap-px border-0 bg-transparent px-0.5"
    >
      {item.variant === 'finderLayers' ? (
        <SidebarMetricFinderIcon />
      ) : (
        <img
          src={item.src}
          alt=""
          className="size-4 shrink-0 object-contain"
          draggable={false}
        />
      )}
      <span className="shrink-0 text-xs font-normal tabular-nums leading-4 text-zinc-500">
        {item.value}
      </span>
    </button>
  )
}

/** Finder.svg → drone.svg → Contact to 2.svg → Contact to 1.svg */
const AGENT_SERVICE_CONFIG_AVATARS = [
  avatarAgentFinder,
  avatarAgentDrone,
  avatarAgentContact2,
  avatarAgentContact1,
] as const

function SidebarStorageFooter() {
  return (
    <div className="flex flex-col gap-1">
      <FilterStatRow left="存储(T)" right="10,000" />
      <Progress
        value={20}
        className="h-2 w-full rounded-xl bg-emerald-100 shadow-none [&>[data-slot=progress-indicator]]:bg-emerald-500"
      />
      <div className="flex h-6 items-center gap-3 text-xs font-normal leading-4 text-zinc-500">
        <span>50T 已用</span>
        <span>950 T未用</span>
      </div>
    </div>
  )
}

function DashboardFilterSidebar() {
  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-5 overflow-y-auto border-r-[0.5px] border-zinc-200 bg-white p-2.5 shadow-none">
      {/** Figma 2266:10938 — 头像行 + 文案标题 + 五列指标 + 服务端/客户端/最后更新 */}
      <div className="flex flex-col gap-1 border-b-[0.5px] border-zinc-200 pb-2">
        <div className="flex items-center justify-between gap-2 overflow-hidden rounded-sm">
          <div className="flex -space-x-2">
            {AGENT_SERVICE_CONFIG_AVATARS.map((src, i) => (
              <div
                key={i}
                className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white bg-zinc-100"
              >
                <img
                  src={src}
                  alt=""
                  className="size-4 object-contain"
                  draggable={false}
                />
              </div>
            ))}
          </div>
          <p className="shrink-0 px-2 py-2 text-sm font-normal leading-5 text-zinc-900">智能体服务配置</p>
        </div>
        {/** 稿宽 9×32px 会超出 280 侧栏内容区；用 9 列等分 grid 适配，避免横向裁切 */}
        <div className="grid h-6 w-full min-w-0 grid-cols-9 gap-0">
          {SIDEBAR_METRIC_ITEMS.flatMap((item, i) => [
            ...(i > 0
              ? [<SidebarMetricDivider key={`sidebar-metric-divider-${i}`} />]
              : []),
            <SidebarMetricCell key={`sidebar-metric-cell-${i}`} item={item} />,
          ])}
        </div>
        <FilterStatRow left="服务端" right="192.168.1.x" />
        <FilterStatRow left="客户端" right="1,599" rightClassName="text-blue-500" />
        <FilterStatRow left="最后更新" right="2026-03-01" />
      </div>

      <ServerSection />

      {/** Figma 2281:12368 — Icon monitor-smartphone（同稿 imgVector4） */}
      <SidebarFilterSection title="终端管理" iconSrc={figmaMetricMonitorSmartphone}>
        <FilterStatRow left="嵌入端（网页）" right="100" />
        <SidebarDottedRule />
        <FilterStatRow left="桌面端" right="100" />
        <SidebarDottedRule />
        <FilterStatRow left="移动端" right="100" />
      </SidebarFilterSection>

      {/** Figma 2281:12395 — Icon file-box（同稿 imgVector5） */}
      <SidebarFilterSection title="模型网关" iconSrc={figmaMetricFileBox}>
        <FilterStatRow left="第三方API" right="100" />
        <SidebarDottedRule />
        <FilterStatRow left="中台提供" right="100" />
        <SidebarDottedRule />
        <FilterStatRow left="内部站点" right="2" />
      </SidebarFilterSection>

      {/** Figma 2305:14224 — Icon cloud-cog */}
      <SidebarFilterSection
        title="企业云盘"
        iconSrc={figmaSidebarEnterpriseCloud}
        right={<span className="text-sm font-normal leading-5 text-emerald-500">20%</span>}
      >
        <FilterStatRow left="图片(张)" right="100" />
        <SidebarDottedRule />
        <FilterStatRow left="视频(个)" right="100" />
        <SidebarDottedRule />
        <SidebarStorageFooter />
      </SidebarFilterSection>

      {/** Figma 2322:14294 — Icon spline-pointer */}
      <SidebarFilterSection
        title="向量数据"
        iconSrc={figmaSidebarVectorData}
        right={<span className="text-sm font-normal leading-5 text-emerald-500">20%</span>}
      >
        <FilterStatRow left="图片(张)" right="100" />
        <SidebarDottedRule />
        <FilterStatRow left="视频(个)" right="100" />
        <SidebarDottedRule />
        <SidebarStorageFooter />
      </SidebarFilterSection>
    </aside>
  )
}

export function DashboardPage() {
  const [mainTab, setMainTab] = useState<(typeof MAIN_TABS)[number]>('词元')
  const [timeRange, setTimeRange] = useState<(typeof TIME_RANGES)[number]>('1 天')
  const [chartDimension, setChartDimension] = useState<ChartDimensionId>('users')
  /** null = 未选中（每行 5 张）；有值 = 详情 + 右侧面板；再次点击同一卡片取消选中 */
  const [selectedMiniIdx, setSelectedMiniIdx] = useState<number | null>(null)

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full bg-white">
      <DashboardFilterSidebar />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-hidden p-2.5">
        <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="bg-zinc-100 p-[3px] rounded-[10px] inline-flex w-fit max-w-full flex-wrap gap-0">
            {MAIN_TABS.map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMainTab(tab)
                  if (tab !== TAB_WITH_MINI_CHARTS) setSelectedMiniIdx(null)
                }}
                className={cn(
                  'min-h-[29px] rounded-[10px] px-2 py-1 text-xs transition-colors',
                  mainTab === tab
                    ? 'bg-white text-zinc-900'
                    : 'text-zinc-900 hover:bg-white/60',
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ChartDimensionDropdown
              value={chartDimension}
              onValueChange={setChartDimension}
            />

            <div className="flex items-center rounded-[10px] border border-zinc-200 p-[3px]">
              {TIME_RANGES.map(tr => (
                <button
                  key={tr}
                  type="button"
                  onClick={() => setTimeRange(tr)}
                  className={cn(
                    'min-h-[29px] rounded-[10px] px-2 py-1 text-xs transition-colors',
                    timeRange === tr
                      ? 'bg-white text-zinc-900'
                      : 'text-zinc-500 hover:text-zinc-900',
                  )}
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {/** key 随 tab 变化，主趋势图重挂载以重播面积动画 */}
          <DashboardThroughputChart key={`${mainTab}-${chartDimension}`} />

          {mainTab === TAB_WITH_MINI_CHARTS ? (
          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-5">
            <div
              className={cn(
                'min-w-0',
                selectedMiniIdx === null ? 'xl:col-span-5' : 'xl:col-span-3',
              )}
            >
              <div
                className={cn(
                  'grid gap-4',
                  selectedMiniIdx === null
                    ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5'
                    : 'sm:grid-cols-2 xl:grid-cols-3',
                )}
              >
                {MINI_CHART_TITLES.map((title, idx) => (
                  <DashboardMiniBarCard
                    key={title}
                    title={title}
                    seriesIndex={idx}
                    isSelected={selectedMiniIdx !== null && selectedMiniIdx === idx}
                    onClick={() =>
                      setSelectedMiniIdx(prev => (prev === idx ? null : idx))
                    }
                  />
                ))}
              </div>
            </div>

            {selectedMiniIdx !== null ? (
            <div className="min-w-0 w-full rounded-lg border border-zinc-200 bg-white p-3 shadow-none xl:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-800">
                  模型
                  <span className="ml-1 font-normal text-zinc-500">
                    · {MINI_CHART_TITLES[selectedMiniIdx]}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              </div>
              {['Gemini', 'Qwen3', 'MiniMax'].map(name => (
                <label
                  key={name}
                  className="flex cursor-pointer items-center gap-2 border-b border-zinc-100 py-2 last:border-b-0"
                >
                  <Checkbox id={name} />
                  <span className="flex-1 text-sm text-zinc-500">{name}</span>
                  <span className="text-xs tabular-nums text-zinc-500">100 词元</span>
                </label>
              ))}
              <div className="mt-4 space-y-3">
                {['请求方', '智能体', 'API Key'].map(title => (
                  <div key={title}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-800">{title}</span>
                      <ChevronDown className="h-4 w-4 text-zinc-400" />
                    </div>
                    <div className="flex items-center gap-2 py-1">
                      <Checkbox id={`${title}-all`} />
                      <span className="text-sm text-zinc-500">全选</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            ) : null}
          </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
