import { useMemo, useState } from 'react'
import {
  BarChart3,
  Bot,
  CaseSensitive,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Database,
  Filter,
  Download,
  Hash,
  LayoutPanelLeft,
  MoreVertical,
  PanelRight,
  Play,
  Plus,
  Search,
  Send,
  LineChart as LineChartIcon,
  SlidersHorizontal,
  Sparkles,
  Table2,
  X,
} from 'lucide-react'
import {
  LabelList,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Input } from '@/app/components/ui/input'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { Label } from '@/app/components/ui/label'
import { Switch } from '@/app/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { Textarea } from '@/app/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/app/components/ui/toggle-group'
import { cn } from '@/app/components/ui/utils'
import {
  QUERY_PREVIEW_ROWS,
  SEMANTIC_TREE,
  SEMANTIC_CHART_LINE_DATA,
  SEMANTIC_VIEW_META,
  type SemanticTreeMeasure,
} from '@/app/pages/tool-registration/toolRegistrationSemanticViewMock'

type MainTab = 'query' | 'chart' | 'meta' | 'deploy'

const CHART_MOCK = [
  { t: '2026-01', pqi: 4200000, pci: 8000000 },
  { t: '2026-02', pqi: 5100000, pci: 9200000 },
  { t: '2026-03', pqi: 4800000, pci: 8800000 },
  { t: '2026-04', pqi: 6000000, pci: 10000000 },
  { t: '2026-05', pqi: 5500000, pci: 9600000 },
]

function MeasureIcon({ kind }: { kind: SemanticTreeMeasure['icon'] }) {
  const cls = 'h-3.5 w-3.5 text-zinc-500'
  switch (kind) {
    case 'hash':
      return <Hash className={cls} />
    case 'type':
    case 'type2':
      return <CaseSensitive className={cls} />
    case 'clock':
      return <Clock className={cls} />
    default:
      return <Hash className={cls} />
  }
}

function SemanticNavTree() {
  const [openDs, setOpenDs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SEMANTIC_TREE.map(d => [d.id, d.defaultOpen !== false])),
  )
  const [openView, setOpenView] = useState<Record<string, boolean>>(() => ({
    'view-maint-plan': true,
  }))

  return (
    <div className="px-3 pb-3">
      {SEMANTIC_TREE.map(ds => (
        <div key={ds.id} className="border-b border-zinc-100 py-1">
          <button
            type="button"
            onClick={() => setOpenDs(s => ({ ...s, [ds.id]: !s[ds.id] }))}
            className="flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-sm text-zinc-800 hover:bg-zinc-50"
          >
            <span className="flex w-4 shrink-0 justify-center">
              <ChevronRight className={cn('h-4 w-4 text-zinc-400 transition-transform', openDs[ds.id] && 'rotate-90')} />
            </span>
            <Database className="h-4 w-4 shrink-0 text-zinc-500" />
            <span className="min-w-0 flex-1 truncate font-normal">{ds.name}</span>
          </button>
          {openDs[ds.id] ? (
            <div className="mt-0.5 space-y-0.5 pl-4">
              {ds.views.map(v => (
                <div key={v.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenView(s => ({ ...s, [v.id]: !s[v.id] }))
                    }}
                    className={cn(
                      'flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-sm',
                      v.active ? 'bg-blue-50 text-zinc-900' : 'text-zinc-700 hover:bg-zinc-50',
                    )}
                  >
                    <span className="flex w-4 shrink-0 justify-center">
                      <ChevronRight className={cn('h-4 w-4 text-zinc-400 transition-transform', (openView[v.id] ?? true) && 'rotate-90')} />
                    </span>
                    <Sparkles className="h-4 w-4 shrink-0 text-zinc-500" />
                    <span className="min-w-0 flex-1 truncate">{v.name}</span>
                    {v.badge ? (
                      <span className="rounded-full border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">{v.badge}</span>
                    ) : null}
                  </button>
                  {(openView[v.id] ?? true) && v.measures.length > 0 ? (
                    <div className="space-y-0.5 border-l border-zinc-100 pl-3">
                      {v.measures.map(m => (
                        <div
                          key={m.id}
                          className={cn(
                            'flex items-center gap-2 rounded-md py-1 pl-1 pr-2 text-xs leading-4',
                            m.active ? 'bg-blue-100/60 text-zinc-900' : 'text-zinc-500',
                          )}
                        >
                          <MeasureIcon kind={m.icon} />
                          <span className="min-w-0 flex-1 truncate">{m.label}</span>
                          {m.meta ? (
                            <span className="shrink-0 rounded border border-zinc-200 bg-white px-1 py-px text-[10px] text-zinc-400">{m.meta}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function SemanticListColumn() {
  const [q, setQ] = useState('')
  return (
    <div className="flex w-[287px] shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex items-center gap-2 px-2.5 py-2.5">
        <div className="relative flex min-h-9 min-w-0 flex-1 items-center rounded-lg bg-zinc-50 pl-3 pr-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="搜索设置"
            className="h-9 border-0 bg-transparent pl-9 pr-2 text-sm placeholder:text-zinc-500 focus-visible:ring-0"
          />
        </div>
        <Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-zinc-500" aria-label="整理">
          <Sparkles className="h-4 w-4" />
        </Button>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <SemanticNavTree />
      </ScrollArea>
    </div>
  )
}

function formatRevenueShort(v: number) {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `$${Math.round(v / 1_000)}k`
  return `$${v}`
}

type SemanticChartTabPanelProps = {
  settingsOpen: boolean
  onSettingsOpenChange: (open: boolean) => void
  onNavigateToQuery: () => void
}

/** 图表配置 Tab：可交互折线图 + 右侧伸缩「图表设置」侧栏 */
function SemanticChartTabPanel({
  settingsOpen,
  onSettingsOpenChange,
  onNavigateToQuery,
}: SemanticChartTabPanelProps) {
  const chartData = useMemo(() => SEMANTIC_CHART_LINE_DATA, [])
  const [resultVsChart, setResultVsChart] = useState<'table' | 'chart'>('chart')
  const [settingsTab, setSettingsTab] = useState<'fields' | 'style'>('fields')
  const [chartType, setChartType] = useState('line')
  const [xType, setXType] = useState('temporal')
  const [aggregate, setAggregate] = useState('none')
  const [stacking, setStacking] = useState('auto')
  const [colorField, setColorField] = useState('')
  const [tooltipsOn, setTooltipsOn] = useState(true)
  const [dataLabelsOn, setDataLabelsOn] = useState(false)

  return (
    <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden bg-white">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-zinc-200 px-2.5 py-1.5">
          <ToggleGroup
            type="single"
            value={resultVsChart}
            onValueChange={v => {
              if (v === 'table') {
                setResultVsChart('table')
                onNavigateToQuery()
              } else if (v === 'chart') {
                setResultVsChart('chart')
              }
            }}
            variant="outline"
            size="sm"
            className="h-8 rounded-md"
          >
            <ToggleGroupItem value="table" aria-label="查询结果" className="h-8 px-2 text-xs font-medium">
              <Table2 className="mr-1 h-3.5 w-3.5" />
              查询结果
            </ToggleGroupItem>
            <ToggleGroupItem value="chart" aria-label="图表" className="h-8 px-2 text-xs font-medium">
              <BarChart3 className="mr-1 h-3.5 w-3.5" />
              图表
            </ToggleGroupItem>
          </ToggleGroup>

          <Button type="button" variant="outline" size="icon" className="h-8 w-8 border-zinc-200" aria-label="筛选">
            <Filter className="h-3.5 w-3.5 text-zinc-600" />
          </Button>

          <div className="min-w-0 flex-1 text-right text-xs text-zinc-500">来自缓存，46 分钟前</div>

          <div className="flex shrink-0 items-center gap-0.5">
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="下载">
              <Download className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="SQL">
              <Code2 className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="Limit">
              <Clock className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-8 gap-1 rounded-lg bg-zinc-900 px-2.5 text-xs text-white hover:bg-zinc-800"
            >
              <Play className="h-3.5 w-3.5" />
              运行
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </Button>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-zinc-100 bg-white px-2.5 py-1.5">
          <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-700">
            Created at
          </span>
          <span className="text-xs text-zinc-500">&lt;</span>
          <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-xs text-zinc-700">
            This month
          </span>
          <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-zinc-400" aria-label="更多">
            <MoreVertical className="h-4 w-4" />
          </Button>
          <Button type="button" variant="outline" size="icon" className="h-7 w-7 border-dashed border-zinc-200" aria-label="添加筛选">
            <Plus className="h-4 w-4 text-zinc-500" />
          </Button>
          <div className="ml-auto flex shrink-0 items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-zinc-500"
              aria-expanded={settingsOpen}
              aria-label={settingsOpen ? '收起图表设置' : '展开图表设置'}
              onClick={() => onSettingsOpenChange(!settingsOpen)}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden p-2.5">
          <div className="flex h-full min-h-[320px] flex-col rounded-lg border border-zinc-200 bg-white">
            <div className="border-b border-zinc-100 px-3 py-2">
              <p className="text-sm font-medium text-zinc-900">Revenue</p>
              <p className="text-xs text-zinc-500">按月</p>
            </div>
            <div className="min-h-0 flex-1 p-2 pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart data={chartData} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
                  <XAxis
                    dataKey="t"
                    tick={{ fontSize: 11, fill: '#737373' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e4e4e7' }}
                  />
                  <YAxis
                    tickFormatter={formatRevenueShort}
                    tick={{ fontSize: 11, fill: '#737373' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e4e4e7' }}
                    domain={[0, 8_000_000]}
                    width={56}
                  />
                  {tooltipsOn ? (
                    <Tooltip
                      formatter={(value: number) => [formatRevenueShort(value), 'Revenue']}
                      labelFormatter={label => `Month: ${label}`}
                      contentStyle={{
                        fontSize: 12,
                        borderRadius: 8,
                        borderColor: '#e4e4e7',
                        boxShadow: 'none',
                      }}
                    />
                  ) : null}
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#1e3a8a"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#1e3a8a', strokeWidth: 0 }}
                    activeDot={{ r: 4 }}
                    isAnimationActive
                  >
                    {dataLabelsOn ? (
                      <LabelList
                        dataKey="revenue"
                        position="top"
                        fontSize={10}
                        fill="#52525b"
                        formatter={(v: number) => formatRevenueShort(v)}
                      />
                    ) : null}
                  </Line>
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          'flex shrink-0 flex-col border-l border-zinc-200 bg-white transition-[width] duration-300 ease-out',
          settingsOpen ? 'w-[min(100%,360px)]' : 'w-0 border-l-0',
        )}
      >
        <div
          className={cn(
            'flex min-h-0 min-w-[280px] flex-1 flex-col overflow-hidden',
            !settingsOpen && 'pointer-events-none opacity-0',
          )}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2.5">
            <span className="text-sm font-medium text-zinc-900">图表设置</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 px-2 text-xs text-zinc-600 hover:text-zinc-900"
              onClick={() => onSettingsOpenChange(false)}
              aria-label="关闭图表设置"
            >
              <X className="h-4 w-4" />
              关闭
            </Button>
          </div>

          <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-4 p-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-zinc-700">图表类型</Label>
                <Select value={chartType} onValueChange={setChartType}>
                  <SelectTrigger className="h-9 rounded-lg border-zinc-200 text-sm">
                    <div className="flex items-center gap-2">
                      <LineChartIcon className="h-4 w-4 text-zinc-500" aria-hidden />
                      <SelectValue placeholder="选择类型" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="line">折线图</SelectItem>
                    <SelectItem value="bar">柱状图</SelectItem>
                    <SelectItem value="area">面积图</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Tabs
                value={settingsTab}
                onValueChange={v => setSettingsTab(v as 'fields' | 'style')}
                className="w-full"
              >
                <TabsList className="grid h-9 w-full grid-cols-2 rounded-lg bg-zinc-100 p-0.5">
                  <TabsTrigger value="fields" className="rounded-md text-xs font-medium">
                    字段
                  </TabsTrigger>
                  <TabsTrigger value="style" className="rounded-md text-xs font-medium">
                    样式
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="fields" className="mt-3 space-y-4 outline-none">
                  <div className="space-y-2 rounded-lg border border-zinc-200 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-zinc-800">X 轴</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded border border-zinc-100 bg-zinc-50/80 px-2 py-1.5">
                      <span className="min-w-0 truncate text-xs text-zinc-700">Created at (Month)</span>
                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6 shrink-0 text-zinc-400">
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-zinc-500">类型</Label>
                      <Select value={xType} onValueChange={setXType}>
                        <SelectTrigger className="h-8 rounded-lg border-zinc-200 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="temporal">时间</SelectItem>
                          <SelectItem value="ordinal">序数</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-lg border border-zinc-200 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-zinc-800">Y 轴</span>
                      <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs text-zinc-600">
                        <Plus className="mr-0.5 h-3.5 w-3.5" />
                        Y 轴
                      </Button>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded border border-zinc-100 bg-zinc-50/80 px-2 py-1.5">
                      <span className="min-w-0 truncate text-xs text-zinc-700">Sum · Price</span>
                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6 shrink-0 text-zinc-400">
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label className="text-xs text-zinc-500">聚合</Label>
                        <Select value={aggregate} onValueChange={setAggregate}>
                          <SelectTrigger className="h-8 rounded-lg border-zinc-200 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">无</SelectItem>
                            <SelectItem value="sum">求和</SelectItem>
                            <SelectItem value="avg">平均</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-zinc-500">堆叠</Label>
                        <Select value={stacking} onValueChange={setStacking}>
                          <SelectTrigger className="h-8 rounded-lg border-zinc-200 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="auto">自动</SelectItem>
                            <SelectItem value="stack">堆叠</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-zinc-800">颜色</Label>
                    <Select value={colorField} onValueChange={setColorField}>
                      <SelectTrigger className="h-9 rounded-lg border-zinc-200 text-sm text-zinc-500">
                        <SelectValue placeholder="选择颜色字段" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="category">类别</SelectItem>
                        <SelectItem value="region">区域</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-2.5 py-2">
                    <Label htmlFor="chart-tooltips" className="text-xs font-normal text-zinc-700">
                      提示框
                    </Label>
                    <Switch
                      id="chart-tooltips"
                      checked={tooltipsOn}
                      onCheckedChange={setTooltipsOn}
                      className="data-[state=checked]:bg-violet-600"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-2.5 py-2">
                    <Label htmlFor="chart-labels" className="text-xs font-normal text-zinc-700">
                      数据标签
                    </Label>
                    <Switch
                      id="chart-labels"
                      checked={dataLabelsOn}
                      onCheckedChange={setDataLabelsOn}
                      className="data-[state=checked]:bg-violet-600"
                    />
                  </div>
                </TabsContent>
                <TabsContent value="style" className="mt-3 space-y-3 outline-none">
                  <p className="text-xs text-zinc-500">线宽、网格、图例与颜色主题等可在后续版本配置。</p>
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

function SemanticMetaTabPanel() {
  const meta = SEMANTIC_VIEW_META
  const [viewName, setViewName] = useState(meta.viewName)
  const [viewDescription, setViewDescription] = useState(meta.viewDescription)

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="flex flex-col gap-4 px-[60px] py-5">
        <p className="text-base leading-6 text-zinc-500">元信息</p>

        <div className="flex flex-col gap-[15px] rounded-[10px] border border-zinc-200 p-2.5">
          <div className="flex min-w-0 gap-1">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm leading-5">
              <p className="font-medium text-zinc-900">视图名称</p>
              <p className="font-normal text-zinc-500">{meta.viewNameHint}</p>
            </div>
            <Input
              value={viewName}
              onChange={e => setViewName(e.target.value)}
              className="h-9 min-h-9 flex-1 rounded-lg border-zinc-200 text-sm text-zinc-900 shadow-none focus-visible:ring-zinc-900/20"
            />
          </div>

          <div className="flex min-w-0 gap-1">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm leading-5">
              <p className="font-medium text-zinc-900">视图描述</p>
              <p className="font-normal text-zinc-500">{meta.viewDescriptionHint}</p>
            </div>
            <Textarea
              value={viewDescription}
              onChange={e => setViewDescription(e.target.value)}
              className="min-h-[72px] flex-1 resize-y rounded-lg border-zinc-200 px-3 py-2 text-sm text-zinc-900 shadow-none focus-visible:ring-zinc-900/20"
            />
          </div>
        </div>

        <p className="text-base leading-6 text-zinc-500">已关联智能体</p>

        <div className="flex flex-col gap-4">
          {meta.linkedAgents.map(agent => (
            <div
              key={agent.id}
              className="flex flex-col gap-[15px] rounded-[10px] border border-zinc-200 p-2.5"
            >
              <div className="flex items-center gap-3 p-1">
                <Bot className="h-4 w-4 shrink-0 text-blue-600" aria-hidden />
                <p className="text-sm font-normal leading-5 text-zinc-900">{agent.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ScrollArea>
  )
}

function SemanticMainPanel() {
  const [mainTab, setMainTab] = useState<MainTab>('query')
  const [showSql, setShowSql] = useState(false)
  const [rowCount, setRowCount] = useState('100')
  const [metaToolbarToggle, setMetaToolbarToggle] = useState(false)
  const [chartSettingsOpen, setChartSettingsOpen] = useState(false)

  const rows = useMemo(() => QUERY_PREVIEW_ROWS, [])

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-zinc-200 px-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <LayoutPanelLeft className="h-4 w-4 shrink-0 text-zinc-400" />
          <Tabs value={mainTab} onValueChange={v => setMainTab(v as MainTab)}>
            <TabsList className="h-auto gap-0 rounded-lg bg-zinc-100 p-0.5">
              <TabsTrigger value="query" className="rounded-md px-2 py-px text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                查询结果
              </TabsTrigger>
              <TabsTrigger value="chart" className="rounded-md px-2 py-px text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                图表配置
              </TabsTrigger>
              <TabsTrigger value="meta" className="rounded-md px-2 py-px text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                元数据
              </TabsTrigger>
              <TabsTrigger value="deploy" className="rounded-md px-2 py-px text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                部署
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {mainTab === 'query' || mainTab === 'chart' ? (
          <div className="flex shrink-0 items-center gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-600">
              <Checkbox checked={showSql} onCheckedChange={v => setShowSql(v === true)} className="size-3.5" />
              SQL
            </label>
            <span className="flex items-center gap-1 text-xs text-zinc-500">
              <BarChart3 className="h-3.5 w-3.5" />
              行数
            </span>
            <Select value={rowCount} onValueChange={setRowCount}>
              <SelectTrigger className="h-8 w-[88px] rounded-lg border-zinc-200 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
                <SelectItem value="500">500</SelectItem>
              </SelectContent>
            </Select>
            <Button type="button" size="sm" className="h-8 gap-1 rounded-lg bg-zinc-900 px-3 text-xs text-white hover:bg-zinc-800">
              <Play className="h-3.5 w-3.5" />
              查询
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="布局">
              <PanelRight className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex shrink-0 items-center p-1">
            <Checkbox
              checked={metaToolbarToggle}
              onCheckedChange={v => setMetaToolbarToggle(v === true)}
              className="size-4"
              aria-label="面板选项"
            />
          </div>
        )}
      </div>

      {mainTab === 'query' ? (
        <div className="min-h-0 flex-1 overflow-auto p-2.5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead className="sticky top-0 z-10 bg-zinc-50">
                <tr className="border-b border-zinc-200">
                  <th className="h-[38px] w-12 px-3 py-0 text-left text-base font-medium leading-6 text-zinc-900">序号</th>
                  <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900"># 数字类型</th>
                  <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">Aa 文本类型</th>
                  <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">时间类型</th>
                  <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">按照年处理</th>
                  <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">其他字段</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((row, i) => (
                  <tr key={`${i}-${row.idx}`} className="bg-white hover:bg-zinc-50">
                    <td className="h-[38px] px-3 py-0 font-mono text-sm leading-5 text-zinc-500">{row.idx}</td>
                    <td className="h-[38px] px-4 py-0 text-sm leading-5 text-zinc-500">{row.num}</td>
                    <td className="h-[38px] px-4 py-0 text-sm leading-5 text-zinc-500">{row.text}</td>
                    <td className="h-[38px] px-4 py-0 text-sm leading-5 text-zinc-500">{row.time}</td>
                    <td className="h-[38px] px-4 py-0 text-sm leading-5 text-zinc-500">{row.yearBucket}</td>
                    <td className="h-[38px] px-4 py-0 text-sm leading-5 text-zinc-500">{row.other || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : mainTab === 'chart' ? (
        <SemanticChartTabPanel
          settingsOpen={chartSettingsOpen}
          onSettingsOpenChange={setChartSettingsOpen}
          onNavigateToQuery={() => setMainTab('query')}
        />
      ) : mainTab === 'meta' ? (
        <SemanticMetaTabPanel />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
          <p className="text-sm text-zinc-500">部署</p>
          <p className="mt-1 text-xs text-zinc-400">配置将在后续版本接入</p>
        </div>
      )}
    </div>
  )
}

function SemanticChatPanel() {
  const [draft, setDraft] = useState('')

  return (
    <div className="flex w-[380px] shrink-0 flex-col border-l border-zinc-200 bg-white">
      <ScrollArea className="min-h-0 flex-1 p-3">
        <div className="space-y-3 text-sm">
          <div className="rounded-lg bg-zinc-50 px-3 py-2 text-zinc-700">
            给我一张图表显示公路的养护技术指标
          </div>
          <div className="space-y-2 text-xs text-zinc-500">
            <p>规划任务步骤（用时 23.5s）</p>
            <p className="flex items-center gap-1">
              费用处理 2 文件 | 搜索
              <ChevronDown className="h-3.5 w-3.5" />
            </p>
          </div>
          <p className="text-sm leading-5 text-zinc-700">我来为您创建一个公路养护技术的图表</p>

          <div className="space-y-2 rounded-lg border border-zinc-200 bg-white p-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-emerald-700">权限确认</span>
              <span className="text-emerald-600">已完成</span>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-2">
            <button type="button" className="flex w-full items-center justify-between text-left text-xs font-medium text-zinc-700">
              搜索匹配视图 (Semantic View)
              <ChevronRight className="h-4 w-4 text-zinc-400" />
            </button>
          </div>

          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-100 px-2 py-1.5">
              <div className="flex gap-1">
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">数据</span>
                <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-white">图表</span>
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">SQL</span>
              </div>
              <Button type="button" variant="ghost" size="sm" className="h-7 text-xs text-zinc-500">
                Export
              </Button>
            </div>
            <div className="h-40 w-full px-1 py-2">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart data={CHART_MOCK} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#737373' }} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }}
                    formatter={(v: number, name: string) => [v.toLocaleString(), name === 'pqi' ? 'PQI' : 'PCI']}
                  />
                  <Line type="monotone" dataKey="pqi" stroke="#3b82f6" strokeWidth={2} dot={false} name="pqi" />
                  <Line type="monotone" dataKey="pci" stroke="#a1a1aa" strokeWidth={1.5} dot={false} name="pci" />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </ScrollArea>

      <div className="shrink-0 border-t border-zinc-200 p-3">
        <p className="mb-2 text-[10px] text-zinc-400">2 个文件</p>
        <Textarea
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder="输入你想构建的图表，如需修改视图范围，需返回数据中增加数据"
          className="min-h-[72px] resize-none rounded-lg border-zinc-200 text-sm"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <Select defaultValue="agent">
            <SelectTrigger className="h-8 w-[120px] rounded-lg border-zinc-200 text-xs">
              <SelectValue placeholder="智能处理" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="agent">智能处理</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1">
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="附件">
              <PanelRight className="h-4 w-4" />
            </Button>
            <Button type="button" size="icon" className="h-8 w-8 rounded-lg bg-zinc-900 text-white hover:bg-zinc-800">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * 数据层 · 视图（Semantic View）工作台：树 + 查询表 + 对话 — Figma 2709:47523
 */
export function ToolRegistrationSemanticView() {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1">
      <SemanticListColumn />
      <SemanticMainPanel />
      <SemanticChatPanel />
    </div>
  )
}
