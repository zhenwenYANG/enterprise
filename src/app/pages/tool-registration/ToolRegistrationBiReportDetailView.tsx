import { type ReactNode, useState } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  Plus,
  Share2,
  Sparkles,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/app/components/ui/collapsible'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import { cn } from '@/app/components/ui/utils'
import type { BiReportRow } from '@/app/pages/tool-registration/toolRegistrationBiReportMock'

const MOCK_BAR = [
  { n: 'a', v: 12 },
  { n: 'b', v: 24 },
  { n: 'c', v: 18 },
  { n: 'd', v: 30 },
]

type Props = {
  report: BiReportRow
  onBack: () => void
}

function MiniChartCard({
  title,
  percent,
  rightSlot,
  children,
}: {
  title: string
  percent: string
  rightSlot?: ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-[208px] flex-col rounded-lg border border-zinc-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-3 py-2">
        <span className="text-xs font-semibold text-zinc-800">{title}</span>
        <span className="text-sm font-medium tabular-nums text-zinc-600">{percent}</span>
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
      <div className="min-h-[160px] flex-1 p-2">{children}</div>
    </div>
  )
}

/** 报表详情主区 — Figma 2718:56394 / 2718:57631 */
export function ToolRegistrationBiReportDetailView({ report, onBack }: Props) {
  const [rowTitle, setRowTitle] = useState(true)
  const [rowCond, setRowCond] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState(true)
  const [openTop, setOpenTop] = useState(true)
  const [openBottom, setOpenBottom] = useState(false)

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
      <div className="flex h-[42px] shrink-0 items-center justify-between gap-2 border-b border-zinc-200 px-5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-zinc-700"
            aria-label="返回报表列表"
            onClick={onBack}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Select defaultValue="a3">
            <SelectTrigger className="h-8 w-24 rounded border-zinc-200 text-xs">
              <SelectValue placeholder="视图" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a1">视图 A</SelectItem>
              <SelectItem value="a2">视图 B</SelectItem>
              <SelectItem value="a3">视图 C</SelectItem>
            </SelectContent>
          </Select>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-700">
            <Checkbox checked={rowTitle} onCheckedChange={v => setRowTitle(v === true)} className="size-4" />
            行标题
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-700">
            <Checkbox checked={rowCond} onCheckedChange={v => setRowCond(v === true)} className="size-4" />
            行条件
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-700">
            <Checkbox checked={aiAnalysis} onCheckedChange={v => setAiAnalysis(v === true)} className="size-4" />
            AI 分析
          </label>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-zinc-700 hover:bg-zinc-50"
          >
            <Share2 className="h-4 w-4 text-zinc-500" />
            分享
          </button>
          <Select defaultValue="pub">
            <SelectTrigger className="h-8 w-[76px] rounded border-zinc-200 text-xs">
              <SelectValue placeholder="发布" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pub">发布</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="更多">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-4 px-5 py-5">
          <div>
            <h1 className="text-base font-semibold leading-6 text-zinc-900">{report.name}</h1>
            <p className="mt-1.5 text-sm leading-5 text-zinc-500">{report.description}</p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white">
            <Collapsible open={openTop} onOpenChange={setOpenTop}>
              <CollapsibleTrigger className="flex h-[52px] w-full items-center justify-between border-b border-zinc-100 px-5 py-3 text-left text-sm font-medium text-zinc-900 hover:bg-zinc-50/80">
                可视化与分组
                <ChevronDown
                  className={cn('h-4 w-4 text-zinc-400 transition-transform', openTop && 'rotate-180')}
                />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="space-y-4 px-5 pb-6 pt-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                    <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1">过滤条件 1</span>
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1">过滤条件 2</span>
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                    <button
                      type="button"
                      className="flex items-center gap-1 rounded border border-dashed border-zinc-200 px-2 py-1 text-zinc-500 hover:bg-zinc-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      添加
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <MiniChartCard title="文件搜索" percent="20%">
                      <ResponsiveContainer width="100%" height={150}>
                        <BarChart data={MOCK_BAR} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                          <XAxis dataKey="n" tick={{ fontSize: 10, fill: '#737373' }} />
                          <YAxis hide />
                          <Tooltip
                            contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }}
                            cursor={{ fill: 'transparent' }}
                          />
                          <Bar dataKey="v" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </MiniChartCard>
                    <MiniChartCard title="向量嵌入（embedding）" percent="20%">
                      <ResponsiveContainer width="100%" height={150}>
                        <BarChart data={MOCK_BAR} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                          <XAxis dataKey="n" tick={{ fontSize: 10, fill: '#737373' }} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }} />
                          <Bar dataKey="v" fill="#71717a" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </MiniChartCard>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <MiniChartCard title="会话和答复" percent="20%">
                      <ResponsiveContainer width="100%" height={150}>
                        <BarChart data={MOCK_BAR} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                          <XAxis dataKey="n" tick={{ fontSize: 10, fill: '#737373' }} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }} />
                          <Bar dataKey="v" fill="#a1a1aa" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </MiniChartCard>
                    <MiniChartCard
                      title="图片生成"
                      percent="20%"
                      rightSlot={
                        <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                          <span className="flex items-center gap-1">
                            <span className="size-2 rounded-sm bg-blue-500" />
                            请求
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="size-2 rounded-sm bg-zinc-400" />
                            10 图片
                          </span>
                        </div>
                      }
                    >
                      <ResponsiveContainer width="100%" height={150}>
                        <BarChart data={MOCK_BAR} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                          <XAxis dataKey="n" tick={{ fontSize: 10, fill: '#737373' }} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }} />
                          <Bar dataKey="v" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </MiniChartCard>
                  </div>

                  <div className="rounded-lg border border-zinc-200">
                    <div className="flex items-center justify-between border-b border-zinc-100 px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-800">AI 分析汇总</span>
                        <span className="text-sm font-medium tabular-nums text-zinc-600">20%</span>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-zinc-500">
                        <Sparkles className="h-3.5 w-3.5" />
                        分析
                      </span>
                    </div>
                    <div className="flex min-h-[166px] items-center justify-center bg-zinc-50/50 px-4 py-8">
                      <Button
                        type="button"
                        className="h-9 gap-2 rounded-lg bg-zinc-900 px-4 text-sm text-white hover:bg-zinc-800"
                      >
                        <Sparkles className="h-4 w-4" />
                        分析生成
                      </Button>
                    </div>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible open={openBottom} onOpenChange={setOpenBottom}>
              <CollapsibleTrigger className="flex h-[52px] w-full items-center justify-between border-t border-zinc-100 px-5 py-3 text-left text-sm font-medium text-zinc-900 hover:bg-zinc-50/80">
                更多指标
                <ChevronDown
                  className={cn('h-4 w-4 text-zinc-400 transition-transform', openBottom && 'rotate-180')}
                />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="grid gap-4 px-5 pb-6 pt-2 md:grid-cols-2">
                  <MiniChartCard title="文件搜索" percent="20%">
                    <ResponsiveContainer width="100%" height={150}>
                      <BarChart data={MOCK_BAR} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                        <XAxis dataKey="n" tick={{ fontSize: 10, fill: '#737373' }} />
                        <YAxis hide />
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }} />
                        <Bar dataKey="v" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </MiniChartCard>
                  <MiniChartCard title="向量嵌入（embedding）" percent="20%">
                    <ResponsiveContainer width="100%" height={150}>
                      <BarChart data={MOCK_BAR} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                        <XAxis dataKey="n" tick={{ fontSize: 10, fill: '#737373' }} />
                        <YAxis hide />
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }} />
                        <Bar dataKey="v" fill="#71717a" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </MiniChartCard>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
