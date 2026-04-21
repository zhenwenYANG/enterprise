import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Loader2,
} from 'lucide-react'
import { Button } from '@/app/components/ui/button'
import { cn } from '@/app/components/ui/utils'
import { DATASET_LIST } from '@/app/pages/tool-registration/toolRegistrationDatasetMock'

const PROMPT_TEXT =
  'Please create initial semantic model, reports and dashboard from the following tables: integrity.chart1, integrity.chart2, integrity.chart3.'

const REASONING_SNIPPET =
  "I'll start by exploring the data sources in parallel. Let me investigate schemas and table statistics before building cubes."

const TODO_ITEMS = [
  'Explore data sources and table schemas',
  'Create semantic data models (cubes & views)',
  'Test models with sample queries',
  'Create 3-5 example reports',
  'Create and publish dashboard',
] as const

const INITIAL_LOG: string[] = ['✓ Searched data source']

type Phase = 'running' | 'completed'

type Props = {
  datasetId: string
  datasetName: string
  onBack: () => void
}

export function ToolRegistrationSemanticDeployView({ datasetId, datasetName, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('running')
  const [reasonOpen, setReasonOpen] = useState(true)
  /** 已完成的前若干条 Todo（0～5） */
  const [progress, setProgress] = useState(0)
  const [logLines, setLogLines] = useState<string[]>(() => [...INITIAL_LOG])

  const appendLog = useCallback((line: string) => {
    setLogLines(prev => [...prev, line])
  }, [])

  useEffect(() => {
    if (phase !== 'running') return
    const id = window.setInterval(() => {
      setProgress(p => {
        const next = p + 1
        if (next <= 3) appendLog('✓ Searched database schema')
        else if (next < TODO_ITEMS.length) appendLog('✓ Queried source data')
        if (next >= TODO_ITEMS.length) {
          window.clearInterval(id)
          setPhase('completed')
          appendLog('✓ Semantic model deployment finished')
        }
        return Math.min(next, TODO_ITEMS.length)
      })
    }, 2200)
    return () => window.clearInterval(id)
  }, [phase, appendLog])

  const skip = () => {
    setPhase('completed')
    setProgress(TODO_ITEMS.length)
    appendLog('✓ Skipped — marked as ready for review')
  }

  const subtitle = useMemo(
    () => DATASET_LIST.find(d => d.id === datasetId)?.description ?? '',
    [datasetId],
  )

  const completedCount = phase === 'completed' ? TODO_ITEMS.length : progress

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <div className="min-h-0 flex-1 overflow-y-auto px-8 py-6 sm:px-[60px]">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          返回数据视图
        </button>

        <h1 className="text-xl font-semibold leading-7 text-zinc-900">Setting up your semantic model</h1>
        <p className="mt-2 text-sm leading-5 text-zinc-500">
          We&apos;re creating your initial semantic model. Please stay on this page.
        </p>
        <p className="mt-1 text-xs text-zinc-400">
          当前数据集：<span className="text-zinc-600">{datasetName}</span>
          {subtitle ? ` · ${subtitle}` : ''}
        </p>

        <div className="mt-8 space-y-4 rounded-[10px] border border-zinc-200 bg-zinc-50/80 p-4">
          <p className="text-sm leading-6 text-zinc-700">{PROMPT_TEXT}</p>

          <div className="border-t border-zinc-200 pt-3">
            <button
              type="button"
              onClick={() => setReasonOpen(o => !o)}
              className="flex w-full items-center gap-2 text-left text-sm font-medium text-zinc-900"
            >
              {reasonOpen ? <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" /> : <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />}
              Reasoning trace
            </button>
            {reasonOpen ? (
              <p className="mt-2 text-sm leading-5 text-zinc-600">{REASONING_SNIPPET}</p>
            ) : null}
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-3">
            <p className="text-xs font-medium text-zinc-500">
              Todos {completedCount} of {TODO_ITEMS.length} completed
            </p>
            <ul className="mt-3 space-y-2">
              {TODO_ITEMS.map((label, i) => {
                const done = phase === 'completed' || i < progress
                const active = phase === 'running' && i === progress && progress < TODO_ITEMS.length
                return (
                  <li key={label} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 shrink-0">
                      {done ? (
                        <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      ) : active ? (
                        <Loader2 className="h-4 w-4 animate-spin text-zinc-700" />
                      ) : (
                        <Circle className="h-4 w-4 text-zinc-300" />
                      )}
                    </span>
                    <span
                      className={cn(
                        'leading-5',
                        done ? 'text-zinc-500 line-through' : active ? 'font-medium text-zinc-900' : 'text-zinc-400',
                      )}
                    >
                      {i + 1}. {label}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="space-y-2 border-t border-zinc-200 pt-3">
            <p className="text-xs font-medium text-zinc-500">Activity</p>
            <div className="max-h-48 space-y-1.5 overflow-y-auto font-mono text-xs leading-relaxed text-zinc-600">
              {logLines.map((line, i) => (
                <p key={`${i}-${line.slice(0, 24)}`}>{line}</p>
              ))}
              {phase === 'running' && progress >= 2 && progress < TODO_ITEMS.length ? (
                <p className="text-zinc-500">
                  It seems the column lookup is returning similar results — querying source tables directly…
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 justify-center border-t border-zinc-200 bg-white p-4">
        <Button
          type="button"
          variant="outline"
          className="h-9 min-w-[120px] rounded-lg border-zinc-200"
          onClick={skip}
          disabled={phase === 'completed'}
        >
          {phase === 'completed' ? '已完成' : '跳过'}
        </Button>
      </div>
    </div>
  )
}
