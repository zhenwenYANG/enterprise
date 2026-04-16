import { useState } from 'react'
import { ChevronsUpDown, Copy, SlidersHorizontal, Target, X } from 'lucide-react'
import { Button } from '@/app/components/ui/button'
import { Badge } from '@/app/components/ui/badge'
import { Label } from '@/app/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group'
import { Slider } from '@/app/components/ui/slider'
import { Textarea } from '@/app/components/ui/textarea'
import { Input } from '@/app/components/ui/input'
import { cn } from '@/app/components/ui/utils'

const SYSTEM_PROMPT = `You are a careful evaluator. Assess the assistant response against the rubric, cite evidence, and output a structured verdict.`

const RULE_USER = `**Conversation** {{item.input}}`
const RULE_ASST = `**Conversation** {{item.input}}`

export function EvaluationDatasetDetailRightPanel() {
  const [method, setMethod] = useState<'label' | 'score'>('score')
  const [passValue, setPassValue] = useState(3)
  const [rangeLo, setRangeLo] = useState('1')
  const [rangeHi, setRangeHi] = useState('5')

  return (
    <aside
      className="flex w-[547px] shrink-0 flex-col overflow-y-auto border-l border-zinc-200 bg-white p-2.5"
      aria-label="评估策略配置"
    >
      <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-zinc-200 pb-0">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-zinc-600">
            <Target className="h-4 w-4" />
          </Button>
          <span className="truncate text-sm leading-5 text-zinc-900">
            标准评估（eval_strategy_20261501）
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-0">
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600" title="复制">
            <Copy className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600" title="关闭">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-4 space-y-1">
        <Label className="text-sm text-zinc-700">模型</Label>
        <div className="flex gap-2">
          <div className="min-w-0 flex-1 rounded-lg border border-zinc-200 px-3 py-2">
            <p className="text-sm font-medium text-zinc-900">养护决策大模型-v3.1</p>
            <p className="mt-1 break-all font-mono text-xs leading-4 text-zinc-500">
              text.format: text tool_choice: auto temp: 1.00 tokens: 2048 top_p: 1.00
            </p>
          </div>
          <Button type="button" variant="outline" size="icon" className="h-9 w-9 shrink-0 border-zinc-200">
            <ChevronsUpDown className="h-4 w-4" />
          </Button>
          <Button type="button" variant="outline" size="icon" className="h-9 w-9 shrink-0 border-zinc-200">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <Label className="text-sm text-zinc-700">工具</Label>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1 border-zinc-200 bg-white px-2 py-0.5 font-normal text-zinc-700">
            联网检索
            <button type="button" className="ml-0.5 rounded p-0.5 hover:bg-zinc-100" aria-label="移除">
              <X className="h-3 w-3" />
            </button>
          </Badge>
          <Button type="button" variant="ghost" size="sm" className="h-7 text-sm text-zinc-600">
            + 添加
          </Button>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <Label className="text-sm text-zinc-700">系统文令</Label>
        <Textarea className="min-h-[93px] rounded-lg border-zinc-200 text-sm" defaultValue={SYSTEM_PROMPT} />
      </div>

      <div className="mt-4 space-y-3">
        <Label className="text-sm text-zinc-700">规则文令</Label>
        <div className="space-y-2">
          <p className="text-xs text-zinc-500">用户</p>
          <Textarea className="min-h-[72px] rounded-lg border-zinc-200 font-mono text-sm" defaultValue={RULE_USER} />
        </div>
        <div className="space-y-2">
          <p className="text-xs text-zinc-500">助手</p>
          <Textarea className="min-h-[72px] rounded-lg border-zinc-200 font-mono text-sm" defaultValue={RULE_ASST} />
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <Label className="text-sm text-zinc-700">评估方式</Label>
        <RadioGroup
          value={method}
          onValueChange={v => setMethod(v as 'label' | 'score')}
          className="flex gap-6"
        >
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-600">
            <RadioGroupItem value="label" id="m-label" />
            标签
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-600">
            <RadioGroupItem value="score" id="m-score" />
            打分
          </label>
        </RadioGroup>

        <div className="space-y-2 pl-1">
          <div className="flex items-center justify-between text-sm text-zinc-700">
            <span>范围</span>
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={rangeLo}
              onChange={e => setRangeLo(e.target.value)}
              className="h-[26px] w-[127px] rounded-lg border-zinc-200 text-center text-sm"
            />
            <span className="text-zinc-400">—</span>
            <Input
              value={rangeHi}
              onChange={e => setRangeHi(e.target.value)}
              className="h-[26px] w-[127px] rounded-lg border-zinc-200 text-center text-sm"
            />
          </div>
        </div>

        <div className="space-y-2 pl-1">
          <div className="flex items-center justify-between text-sm text-zinc-700">
            <span>通过值</span>
            <span className="tabular-nums text-zinc-600">{passValue.toFixed(2)}</span>
          </div>
          <Slider
            value={[passValue]}
            onValueChange={([v]) => setPassValue(v)}
            min={Number(rangeLo) || 1}
            max={Number(rangeHi) || 5}
            step={0.01}
            className="w-full"
          />
        </div>
      </div>

      <div className="mt-8 flex flex-col items-stretch gap-3 pb-4">
        <Button type="button" variant="outline" className={cn('h-9 w-full border-zinc-200 bg-zinc-50 text-zinc-900')}>
          运行
        </Button>
        <Button type="button" variant="outline" className="h-9 w-full border-zinc-200 bg-zinc-50 text-zinc-900">
          评估策略另存为
        </Button>
        <Button type="button" className="h-9 w-full bg-zinc-900 text-white hover:bg-zinc-800">
          保存
        </Button>
      </div>
    </aside>
  )
}
