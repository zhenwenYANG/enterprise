import { useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  PanelRight,
  Send,
} from 'lucide-react'
import {
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/app/components/ui/button'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { Textarea } from '@/app/components/ui/textarea'

const CHART_MOCK = [
  { t: '2026-01', pqi: 4200000, pci: 8000000 },
  { t: '2026-02', pqi: 5100000, pci: 9200000 },
  { t: '2026-03', pqi: 4800000, pci: 8800000 },
]

/** 报表详情右侧对话 — Figma 2718:57689 */
export function ToolRegistrationBiReportChatPanel() {
  const [draft, setDraft] = useState('')

  return (
    <div className="flex w-[380px] shrink-0 flex-col border-l border-zinc-200 bg-white">
      <div className="flex h-10 shrink-0 items-center justify-end border-b border-zinc-200 px-3">
        <button
          type="button"
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-zinc-700 hover:bg-zinc-50"
        >
          <span className="text-zinc-500">＋</span>
          新会话
        </button>
      </div>

      <ScrollArea className="min-h-0 flex-1 p-2.5">
        <div className="space-y-3 text-sm">
          <div className="rounded-lg bg-zinc-50 px-3 py-2 text-zinc-700">根据当前报表补充养护指标分析</div>
          <div className="space-y-2 text-xs text-zinc-500">
            <p>规划任务步骤（用时 23.5s）</p>
            <p className="flex items-center gap-1">
              资源处理 2 文件, 1 搜索
              <ChevronDown className="h-3.5 w-3.5" />
            </p>
          </div>
          <p className="text-sm leading-5 text-zinc-700">我来关联报表中的图表块并校验权限</p>

          <div className="space-y-2 rounded-lg border border-zinc-200 bg-white p-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-emerald-700">权限确认</span>
              <span className="text-emerald-600">已同意</span>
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
              <span className="text-xs font-medium text-zinc-700">请求数据视图</span>
              <Button type="button" variant="ghost" size="sm" className="h-7 text-xs text-zinc-500">
                导出
              </Button>
            </div>
            <Tabs defaultValue="chart" className="w-full">
              <div className="border-b border-zinc-100 px-2">
                <TabsList className="grid h-8 w-full grid-cols-3 bg-transparent p-0">
                  <TabsTrigger
                    value="data"
                    className="rounded-none border-b-2 border-transparent text-xs data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent"
                  >
                    数据
                  </TabsTrigger>
                  <TabsTrigger
                    value="chart"
                    className="rounded-none border-b-2 border-transparent text-xs data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent"
                  >
                    图表
                  </TabsTrigger>
                  <TabsTrigger
                    value="sql"
                    className="rounded-none border-b-2 border-transparent text-xs data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent"
                  >
                    SQL
                  </TabsTrigger>
                </TabsList>
              </div>
            </Tabs>
            <div className="h-44 w-full px-1 py-2">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart data={CHART_MOCK} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#737373' }} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e4e4e7' }}
                    formatter={(v: number) => [v.toLocaleString(), '']}
                  />
                  <Line type="monotone" dataKey="pqi" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="pci" stroke="#a1a1aa" strokeWidth={1.5} dot={false} />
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
        <p className="mt-2 text-center text-[10px] text-zinc-400">内容由大模型生成，请核对后使用</p>
      </div>
    </div>
  )
}
