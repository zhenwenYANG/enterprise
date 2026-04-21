import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  File as FileIcon,
  FileText,
  Languages,
  Minus,
  Pencil,
  Plus,
  Redo2,
  Search,
  Trash2,
  Undo2,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import { Switch } from '@/app/components/ui/switch'
import { cn } from '@/app/components/ui/utils'
import { DEFAULT_DETAIL_SEGMENTS, type VectorDetailSegment } from './vectorStoreDetailMock'
import { getVectorFileRow } from './vectorStoreMockData'

const iconBtn =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20'

function SegmentAiToolbar({ onAction }: { onAction: (key: string) => void }) {
  const Item = ({
    k,
    icon: Icon,
    label,
    danger,
  }: {
    k: string
    icon: typeof Copy
    label: string
    danger?: boolean
  }) => (
    <button
      type="button"
      onClick={() => onAction(k)}
      className="flex items-center gap-1 rounded-md px-1.5 py-1 text-sm text-zinc-800 hover:bg-zinc-50"
    >
      <Icon className="h-4 w-4 shrink-0 text-zinc-600" />
      <span className={cn(danger && 'text-red-600')}>{label}</span>
    </button>
  )

  return (
    <div
      className="flex flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1.5"
      role="toolbar"
      aria-label="智能体分段操作"
    >
      <Item k="copy" icon={Copy} label="复制" />
      <div className="h-2.5 w-px bg-zinc-200" aria-hidden />
      <Item k="translate" icon={Languages} label="翻译" />
      <div className="h-2.5 w-px bg-zinc-200" aria-hidden />
      <Item k="original" icon={FileIcon} label="原文" />
      <div className="h-2.5 w-px bg-zinc-200" aria-hidden />
      <Item k="rewrite" icon={Pencil} label="改写" />
      <div className="h-2.5 w-px bg-zinc-200" aria-hidden />
      <Item k="deleteRewrite" icon={Trash2} label="删除改写" danger />
      <div className="h-2.5 w-px bg-zinc-200" aria-hidden />
      <div className="flex items-center pl-1">
        <Switch
          defaultChecked
          className="data-[state=checked]:bg-blue-600"
          onCheckedChange={() => toast.message('分段启用状态')}
        />
      </div>
    </div>
  )
}

function AgentSegmentBlock({
  seg,
  selected,
  onSelect,
  checked,
  onChecked,
}: {
  seg: VectorDetailSegment
  selected: boolean
  onSelect: () => void
  checked: boolean
  onChecked: (v: boolean) => void
}) {
  const enabled = seg.status === 'enabled'
  const isPair = seg.variant === 'rewritePair'

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'border-b border-zinc-100 py-3',
        selected && 'relative z-0',
      )}
    >
      <div className="flex items-center gap-2">
        <Checkbox
          checked={checked}
          onCheckedChange={v => onChecked(v === true)}
          onClick={e => e.stopPropagation()}
          className="size-4"
          aria-label={`选择分段 ${seg.id}`}
        />
        <span className="text-xs leading-[18px] text-zinc-700">{seg.charLabel}</span>
        <span className="flex-1" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-600">{enabled ? '已启用' : '未启用'}</span>
          <span
            className={cn(
              'h-2.5 w-2.5 rounded-full',
              enabled ? 'bg-emerald-500' : 'bg-zinc-300',
            )}
            aria-hidden
          />
        </div>
      </div>

      <div className={cn('mt-2 rounded-md px-2 py-1.5', selected && 'border border-blue-600 bg-blue-50')}>
        {isPair && seg.strikethroughBody && seg.rewriteBody ? (
          <div className="space-y-2">
            <p className="text-sm leading-5 text-zinc-400 line-through">{seg.strikethroughBody}</p>
            <div className="rounded-md border border-blue-600 bg-[#d1e0ff] px-2 py-1.5">
              <p className="text-sm leading-5 text-zinc-900">{seg.rewriteBody}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-5 text-zinc-800">{seg.body}</p>
        )}

        {selected && (
          <div className="mt-3">
            <SegmentAiToolbar
              onAction={key => {
                toast.message('智能体操作', { description: key })
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export function EnterpriseVectorStoreDetailPage() {
  const { fileId: fileIdParam } = useParams<{ fileId: string }>()
  const fileId = fileIdParam ? decodeURIComponent(fileIdParam) : ''

  const file = useMemo(() => (fileId ? getVectorFileRow(fileId) : undefined), [fileId])

  const [page, setPage] = useState(11)
  const pageTotal = 38
  const [zoomPct, setZoomPct] = useState(100)
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>('s2')
  const [segmentChecked, setSegmentChecked] = useState<Record<string, boolean>>({})

  if (!file) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center gap-3 bg-white p-4">
        <p className="text-sm text-zinc-500">未找到该文件</p>
        <Link
          to="/enterprise-vector-store"
          className="text-sm text-zinc-900 underline underline-offset-2 hover:text-zinc-700"
        >
          返回企业向量库
        </Link>
      </div>
    )
  }

  const displayName = file.fileName.replace(/\.html$/i, '.pdf')
  const breadcrumbTail = `linyangjinlei/${displayName}`

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-row bg-white">
      {/* 左 50%：首行工具条（仅本列宽）+ 文档 */}
      <section
        className="flex min-h-0 min-w-0 flex-1 basis-0 flex-col border-r border-zinc-200 bg-white"
        aria-label="文档原文"
      >
        {/* 第一行图标/导航：只占左半边，不跨右侧智能体列 */}
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-2.5">
          <nav className="flex min-w-0 flex-1 items-center gap-1 text-sm" aria-label="面包屑">
            <Link to="/enterprise-vector-store" className="shrink-0 text-zinc-500 hover:text-zinc-800">
              企业向量库
            </Link>
            <span className="text-zinc-300">/</span>
            <span className="truncate font-normal text-zinc-500" title={breadcrumbTail}>
              {breadcrumbTail}
            </span>
          </nav>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <div className="inline-flex items-center overflow-hidden rounded-lg border border-zinc-200">
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
                aria-label="上一屏"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[4rem] px-1.5 text-center text-xs text-zinc-600">
                {page} / {pageTotal}
              </span>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center border-l border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
                aria-label="下一屏"
                disabled={page >= pageTotal}
                onClick={() => setPage(p => Math.min(pageTotal, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="inline-flex items-center overflow-hidden rounded-lg border border-zinc-200">
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-50"
                aria-label="缩小"
                onClick={() => setZoomPct(z => Math.max(50, z - 10))}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[3.25rem] px-1 text-center text-xs text-zinc-600">{zoomPct}%</span>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center border-l border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                aria-label="放大"
                onClick={() => setZoomPct(z => Math.min(200, z + 10))}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button type="button" className={iconBtn} aria-label="搜索">
              <Search className="h-4 w-4" />
            </button>
          </div>
        </header>
        <div className="flex h-11 shrink-0 items-center border-b border-[#f2f4f7] px-2.5">
          <span className="truncate text-sm text-zinc-900" title={file.fileName}>
            {displayName}
          </span>
        </div>
        <ScrollArea className="min-h-0 flex-1 bg-zinc-50/80">
          <div className="space-y-0 p-6">
            <div className="mx-auto max-w-full rounded-sm border border-zinc-200 bg-white">
              <div className="h-[min(58vh,520px)] bg-gradient-to-b from-white to-zinc-50 p-6">
                <p className="text-sm leading-6 text-zinc-800">
                  <span className="bg-blue-100/80 text-blue-900 ring-2 ring-blue-600/30">
                    {DEFAULT_DETAIL_SEGMENTS[0]?.body.slice(0, 120) ?? '文档预览占位'}
                  </span>
                  {DEFAULT_DETAIL_SEGMENTS[0]?.body.slice(120) ?? ''}
                </p>
              </div>
            </div>
            <div className="mx-auto mt-4 max-w-full rounded-sm border border-zinc-200 bg-white p-6">
              <p className="text-sm leading-6 text-zinc-600">
                第二页预览占位（与稿图多页滚动一致，此处为静态示意）。
              </p>
            </div>
            <div className="relative mx-auto mt-8 max-w-full rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-zinc-700">
              该部分不录入知识库
            </div>
          </div>
        </ScrollArea>
      </section>

      {/* 右 50%：智能体分析 */}
      <section
        className="flex min-h-0 min-w-0 flex-1 basis-0 flex-col border-r border-[#f2f4f7] bg-white"
        aria-label="智能体分析"
      >
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-[#f2f4f7] px-2.5 py-1">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 rounded-lg border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-700"
              >
                <FileText className="h-4 w-4" />
                Markdown
              </Button>
              <div className="flex items-center">
                <button type="button" className={cn(iconBtn, 'h-8 w-8')} aria-label="翻译" title="翻译">
                  <Languages className="h-4 w-4" />
                </button>
                <button type="button" className={cn(iconBtn, 'h-8 w-8')} aria-label="语言" title="语言">
                  <span className="text-xs font-medium">A</span>
                </button>
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="h-8 rounded-lg bg-zinc-100 px-3 text-sm font-normal text-zinc-700 hover:bg-zinc-200/80"
              >
                摘要
              </Button>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" className={cn(iconBtn, 'h-8 w-8')} aria-label="撤销">
                <Undo2 className="h-4 w-4" />
              </button>
              <button type="button" className={cn(iconBtn, 'h-8 w-8')} aria-label="重做">
                <Redo2 className="h-4 w-4" />
              </button>
              <button type="button" className={cn(iconBtn, 'h-8 w-8')} aria-label="下载">
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
          <ScrollArea className="min-h-0 flex-1">
            <div className="px-6 py-2.5">
              {DEFAULT_DETAIL_SEGMENTS.map(seg => (
                <AgentSegmentBlock
                  key={seg.id}
                  seg={seg}
                  selected={selectedSegmentId === seg.id}
                  onSelect={() => setSelectedSegmentId(seg.id)}
                  checked={segmentChecked[seg.id] ?? false}
                  onChecked={v =>
                    setSegmentChecked(prev => ({
                      ...prev,
                      [seg.id]: v,
                    }))
                  }
                />
              ))}
            </div>
          </ScrollArea>
        </section>

      {/* 最右：图谱占位（独立窄栏，不参与中间 50%/50%） */}
      <aside
        className="flex w-[60px] min-w-[60px] shrink-0 flex-col border-l border-zinc-200 bg-white"
        aria-label="知识图谱占位"
      />
    </div>
  )
}
