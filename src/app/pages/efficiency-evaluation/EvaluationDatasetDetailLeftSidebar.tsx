import { useState } from 'react'
import { ChevronDown, Copy, Info, LayoutGrid, Plus, Search } from 'lucide-react'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import { cn } from '@/app/components/ui/utils'

type Props = {
  datasetSlug: string
  datasetTitle: string
  datasetDesc: string
}

export function EvaluationDatasetDetailLeftSidebar({
  datasetSlug,
  datasetTitle,
  datasetDesc,
}: Props) {
  const [inputChecked, setInputChecked] = useState(true)
  const [outChecked, setOutChecked] = useState(true)
  const [manualChecked, setManualChecked] = useState(true)
  const [stdChecked, setStdChecked] = useState(true)
  const [m1, setM1] = useState(false)
  const [m2, setM2] = useState(false)
  const [m3, setM3] = useState(false)

  return (
    <aside
      className="flex w-[327px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-zinc-200 bg-white p-2.5"
      aria-label="数集配置"
    >
      <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-zinc-200 pb-0">
        <div className="flex h-8 items-center gap-0 overflow-hidden rounded">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 rounded-sm text-zinc-600"
            aria-label="数集"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <span className="truncate px-2 font-mono text-xs leading-4 text-zinc-500">{datasetSlug}</span>
        </div>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-zinc-600" title="复制">
          <Copy className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative shrink-0 rounded-lg bg-zinc-100 p-2">
        <p className="text-sm font-medium leading-5 text-zinc-900">{datasetTitle}</p>
        <p className="mt-1 text-sm leading-5 text-zinc-400">{datasetDesc}</p>
      </div>

      <section className="border-b border-zinc-200 px-3 py-2">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400">添加输入</span>
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        </div>
        <label className="flex h-6 cursor-pointer items-center gap-3">
          <Checkbox checked={inputChecked} onCheckedChange={v => setInputChecked(v === true)} />
          <span className="text-sm leading-5 text-zinc-500">输入</span>
        </label>
        <button
          type="button"
          className="mt-2 flex h-6 w-full items-center gap-3 rounded text-left text-sm text-zinc-900 hover:bg-zinc-50"
        >
          <Plus className="h-4 w-4 text-zinc-600" />
          <span>新建</span>
        </button>
      </section>

      <section className="border-b border-zinc-200 px-3 py-2">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400">输出字段</span>
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        </div>
        <label className="flex h-6 cursor-pointer items-center gap-3">
          <Checkbox checked={outChecked} onCheckedChange={v => setOutChecked(v === true)} />
          <span className="text-sm leading-5 text-zinc-500">输出</span>
        </label>
        <label className="mt-2 flex h-6 cursor-pointer items-center gap-3">
          <Checkbox checked={manualChecked} onCheckedChange={v => setManualChecked(v === true)} />
          <span className="text-sm leading-5 text-zinc-500">人工赞评</span>
        </label>
      </section>

      <section className="border-b border-zinc-200 px-3 py-2">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-800">评估策略</span>
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        </div>
        <div className="overflow-hidden rounded-lg border border-zinc-200">
          <div className="flex min-h-9 items-center gap-2 border-b border-zinc-200 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <span className="text-sm text-zinc-500">搜索策略</span>
          </div>
          <div className="space-y-2.5 px-3 py-2">
            <div className="flex items-center gap-1.5">
              <label className="flex h-6 flex-1 cursor-pointer items-center gap-3">
                <Checkbox checked={stdChecked} onCheckedChange={v => setStdChecked(v === true)} />
                <span className="text-sm leading-5 text-zinc-500">标准</span>
              </label>
              <Info className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden />
            </div>
            <label className="flex h-6 cursor-pointer items-center gap-3">
              <Checkbox checked={m1} onCheckedChange={v => setM1(v === true)} />
              <span className="text-sm leading-5 text-zinc-500">模型能力</span>
            </label>
            <label className="flex h-6 cursor-pointer items-center gap-3">
              <Checkbox checked={m2} onCheckedChange={v => setM2(v === true)} />
              <span className="text-sm leading-5 text-zinc-500">智能体运行</span>
            </label>
            <label className="flex h-6 cursor-pointer items-center gap-3">
              <Checkbox checked={m3} onCheckedChange={v => setM3(v === true)} />
              <span className="text-sm leading-5 text-zinc-500">端点字符</span>
            </label>
          </div>
          <div className="flex min-h-10 items-center justify-between border-t border-zinc-200 px-3 py-2">
            <span className="flex items-center gap-3 text-sm text-zinc-900">
              <Plus className="h-4 w-4 text-zinc-600" />
              添加
            </span>
            <ChevronDown className="h-4 w-4 text-zinc-400" />
          </div>
        </div>
      </section>

      <div className="space-y-2 px-3 py-2">
        {['智能体评估（日志导入）', '模型评估（excel导入）', '批量导出'].map(label => (
          <button
            key={label}
            type="button"
            className={cn(
              'block w-full rounded-md py-1.5 text-left text-sm text-zinc-900',
              'hover:bg-zinc-50',
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </aside>
  )
}
