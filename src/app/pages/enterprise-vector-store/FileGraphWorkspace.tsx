import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type NodeProps,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  BookOpen,
  ChevronLeft,
  Download,
  FileSearch,
  GitMerge,
  LayoutGrid,
  Maximize2,
  Search,
  Settings,
  Share2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/app/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu'
import { Input } from '@/app/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { cn } from '@/app/components/ui/utils'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import { buildKnowledgeGraph, KNOWLEDGE_DETAIL_DEFAULT, type GraphBlobData } from './knowledgeGraphFromSegment'

export type KnowledgeFileContext = {
  fileId: string
  fileName: string
  segmentMode: string
}

type FileGraphWorkspaceProps = {
  knowledgeFile: KnowledgeFileContext | null
  onCloseKnowledge: () => void
}

const GRAPH_NODE_COLORS = {
  org: '#7c3aed',
  person: '#22c55e',
  geo: '#f97316',
  category: '#3b82f6',
  event: '#ef4444',
} as const

const FILES_INITIAL_NODES: Node<GraphBlobData>[] = [
  { id: 'n1', position: { x: 380, y: 80 }, type: 'graphBlob', data: { label: '江苏正方交通科技有限公司', size: 56, color: GRAPH_NODE_COLORS.org, kind: 'org' } },
  { id: 'n2', position: { x: 180, y: 220 }, type: 'graphBlob', data: { label: '文件名', size: 40, color: GRAPH_NODE_COLORS.category, kind: 'category' } },
  { id: 'n3', position: { x: 520, y: 200 }, type: 'graphBlob', data: { label: '节点名称', size: 36, color: GRAPH_NODE_COLORS.person, kind: 'person' } },
  { id: 'n4', position: { x: 80, y: 360 }, type: 'graphBlob', data: { label: '养护知识片段', size: 28, color: GRAPH_NODE_COLORS.geo, kind: 'geo' } },
  { id: 'n5', position: { x: 280, y: 400 }, type: 'graphBlob', data: { label: 'chunk-a113a', size: 24, color: GRAPH_NODE_COLORS.event, kind: 'event' } },
  { id: 'n6', position: { x: 460, y: 380 }, type: 'graphBlob', data: { label: '桥梁检测', size: 30, color: GRAPH_NODE_COLORS.category, kind: 'category' } },
  { id: 'n7', position: { x: 640, y: 300 }, type: 'graphBlob', data: { label: '段落引用', size: 22, color: GRAPH_NODE_COLORS.person, kind: 'person' } },
  { id: 'n8', position: { x: 340, y: 520 }, type: 'graphBlob', data: { label: '正方简介', size: 26, color: GRAPH_NODE_COLORS.org, kind: 'org' } },
]

const EDGE_STROKE = '#27272a'
const ARROW = {
  type: MarkerType.ArrowClosed as const,
  width: 22,
  height: 22,
  color: EDGE_STROKE,
}

const FILES_INITIAL_EDGES: Edge[] = [
  { id: 'e1', source: 'n1', target: 'n3', label: 'XXXX', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
  { id: 'e2', source: 'n1', target: 'n2', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
  { id: 'e3', source: 'n2', target: 'n4', label: 'XXXX', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
  { id: 'e4', source: 'n3', target: 'n6', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
  { id: 'e5', source: 'n4', target: 'n5', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
  { id: 'e6', source: 'n5', target: 'n8', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
  { id: 'e7', source: 'n6', target: 'n7', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
  { id: 'e8', source: 'n1', target: 'n7', style: { strokeWidth: 2.5 }, markerEnd: ARROW },
].map(e => ({
  ...e,
  style: { stroke: EDGE_STROKE, strokeWidth: 2.5, ...e.style },
  labelStyle: { fill: '#52525b', fontSize: 12, fontWeight: 500 },
  labelBgStyle: { fill: '#ffffff', fillOpacity: 0.95 },
  labelBgPadding: [4, 6] as [number, number],
}))

/** 文件级图谱：对应稿图 2516:25999 */
const LAYOUT_PRESETS_FILES = ['圆形布局', '圆环布局', '随机布局', '无重叠布局', '力导向布局', '力图拉斯布局'] as const

/** 知识图库（点击文件后）：稿图 2516:28716 布局菜单首项为「图形布局」 */
const LAYOUT_PRESETS_KNOWLEDGE = [
  '图形布局',
  '圆环布局',
  '随机布局',
  '无重叠布局',
  '力导向布局',
  '力图拉斯布局',
] as const

const FILES_DETAIL = {
  titleId: '江苏正方交通科技有限公司',
  name: '江苏正方交通科技有限公司',
  type: 'organization',
  source: '正方简介.docx',
  paragraphId: 'chunk-a113a…',
  description:
    '江苏正方交通科技有限公司专注于路网与桥梁智能监测、养护决策支持与向量知识检索，以下为示意描述文本，用于右侧属性面板展示与稿图对齐。',
  parent: '养护知识库',
  children: 'chunk-a113a、桥梁检测条目',
}

function GraphBlobNode({ data, selected }: NodeProps<GraphBlobData>) {
  const d = data
  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          'rounded-full border-2 border-white shadow-sm transition-[box-shadow]',
          selected && 'ring-2 ring-zinc-900 ring-offset-2',
        )}
        style={{
          width: d.size,
          height: d.size,
          backgroundColor: d.color,
        }}
      />
      <span className="mt-1 max-w-[140px] text-center text-xs leading-4 text-zinc-600">{d.label}</span>
    </div>
  )
}

const nodeTypes = { graphBlob: GraphBlobNode }

function DotsGridIcon({ className }: { className?: string }) {
  return (
    <span className={cn('inline-grid grid-cols-3 gap-px text-zinc-800', className)} aria-hidden>
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className="size-[5px] rounded-full bg-current" />
      ))}
    </span>
  )
}

const LEGEND = [
  { key: 'organization', label: 'Organization', color: GRAPH_NODE_COLORS.org },
  { key: 'person', label: 'Person', color: GRAPH_NODE_COLORS.person },
  { key: 'geographic', label: 'Geographic', color: GRAPH_NODE_COLORS.geo },
  { key: 'category', label: 'Category', color: GRAPH_NODE_COLORS.category },
  { key: 'event', label: 'Event', color: GRAPH_NODE_COLORS.event },
] as const

export function FileGraphWorkspace({ knowledgeFile, onCloseKnowledge }: FileGraphWorkspaceProps) {
  const isKnowledge = Boolean(knowledgeFile)

  const knowledgeGraph = useMemo(() => {
    if (!knowledgeFile) return { nodes: FILES_INITIAL_NODES, edges: FILES_INITIAL_EDGES }
    return buildKnowledgeGraph(knowledgeFile.segmentMode, knowledgeFile.fileName)
  }, [knowledgeFile])

  const [nodes, setNodes, onNodesChange] = useNodesState(knowledgeGraph.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(knowledgeGraph.edges)

  useEffect(() => {
    setNodes(knowledgeGraph.nodes)
    setEdges(knowledgeGraph.edges)
  }, [knowledgeFile, knowledgeGraph, setNodes, setEdges])

  const [graphSearch, setGraphSearch] = useState('')
  const [scope, setScope] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(() => knowledgeGraph.nodes[0]?.id ?? null)

  useEffect(() => {
    setSelectedId(knowledgeGraph.nodes[0]?.id ?? null)
  }, [knowledgeFile, knowledgeGraph.nodes])

  const selectedNode = useMemo(() => nodes.find(n => n.id === selectedId) ?? null, [nodes, selectedId])

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node<GraphBlobData>) => {
      setSelectedId(node.id)
    },
    [],
  )

  useEffect(() => {
    if (selectedId && !nodes.some(n => n.id === selectedId)) {
      setSelectedId(nodes[0]?.id ?? null)
    }
  }, [nodes, selectedId])

  const layoutPresets = isKnowledge ? LAYOUT_PRESETS_KNOWLEDGE : LAYOUT_PRESETS_FILES

  const panelDetail = isKnowledge
    ? {
        titleId: knowledgeFile!.fileName,
        name: knowledgeFile!.fileName.replace(/\.[^.]+$/, '') || knowledgeFile!.fileName,
        type: 'document_chunk_mixed',
        source: knowledgeFile!.fileName,
        paragraphId: `chunk-${knowledgeFile!.fileId.slice(0, 8)}…`,
        description:
          '以下为依据当前分段方式展开的知识子图示意：节点与边将随分段策略（字符块 / 分页 / 父子 / 智能）变化拓扑结构。',
        parent: KNOWLEDGE_DETAIL_DEFAULT.parent,
        children: `${KNOWLEDGE_DETAIL_DEFAULT.childrenPrimary}、${KNOWLEDGE_DETAIL_DEFAULT.childrenSecondary}`,
      }
    : FILES_DETAIL

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-zinc-50">
      {/* 稿图 2517:29960：浅灰顶栏 + 左 git-merge+标题 + 右 图谱导出 / 召回测试（知识图库）；文件图谱为 Upload+调试由表格入口时保留图谱导出+召回测试对齐新稿 */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-[#f2f4f7] px-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {isKnowledge && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 shrink-0 gap-1 px-2 text-zinc-700"
              onClick={onCloseKnowledge}
              title="返回文件级图谱"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
          <div className="flex h-8 min-w-0 items-center gap-2 rounded-lg bg-white px-3 py-1.5">
            <GitMerge className="h-4 w-4 shrink-0 text-[#344054]" />
            <span className="truncate text-sm font-normal text-[#344054]">
              {isKnowledge ? '知识图库' : '文件图谱'}
            </span>
          </div>
          {isKnowledge && (
            <span className="hidden min-w-0 truncate rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-600 sm:inline-block" title={knowledgeFile!.fileName}>
              {knowledgeFile!.fileName}
              <span className="ml-2 text-zinc-400">· {knowledgeFile!.segmentMode}</span>
            </span>
          )}
          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger className="h-8 w-[108px] shrink-0 rounded-lg border-zinc-200 bg-white text-sm">
              <SelectValue placeholder="范围" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="archived">已归档</SelectItem>
              <SelectItem value="active">启用中</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative hidden min-w-0 sm:block sm:min-w-[200px] md:min-w-[240px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <Input
              value={graphSearch}
              onChange={e => setGraphSearch(e.target.value)}
              placeholder="搜索"
              className="h-8 rounded-lg border-zinc-200 bg-white pl-8 pr-2 text-sm"
            />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm transition-colors hover:bg-zinc-50"
            onClick={() => toast.success('图谱导出（示意）')}
          >
            <Download className="h-4 w-4 shrink-0" />
            图谱导出
          </button>
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm transition-colors hover:bg-zinc-50"
            onClick={() => toast.message('召回测试', { description: '向量召回验证（示意）' })}
          >
            <FileSearch className="h-4 w-4 shrink-0" />
            召回测试
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <ReactFlow
          key={isKnowledge ? `kg-${knowledgeFile?.fileId}` : 'files'}
          className="!bg-zinc-50"
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 1.2 }}
          minZoom={0.4}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          defaultEdgeOptions={{
            style: { stroke: EDGE_STROKE, strokeWidth: 2.5 },
            markerEnd: ARROW,
            labelStyle: { fill: '#52525b', fontSize: 12, fontWeight: 500 },
            labelBgStyle: { fill: '#ffffff', fillOpacity: 0.95 },
          }}
        >
          <Background variant={BackgroundVariant.Dots} color="#d4d4d8" gap={16} />
        </ReactFlow>

        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 flex flex-col overflow-hidden rounded-lg border border-[#eaecf0] bg-white shadow-sm">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                title="布局"
                className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-t-md rounded-b-none bg-[#f2f4f7] text-zinc-800 transition-colors hover:bg-zinc-200/80"
              >
                <DotsGridIcon className="w-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" className="w-48">
              {layoutPresets.map(name => (
                <DropdownMenuItem
                  key={name}
                  onClick={() => {
                    toast.message(`已选择：${name}`, { description: '当前为前端示意，后续对接布局引擎。' })
                  }}
                >
                  {name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            title="网格对齐"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center text-zinc-700 transition-colors hover:bg-zinc-50"
            onClick={() => toast.message('网格对齐', { description: '对齐与分布（示意）' })}
          >
            <LayoutGrid className="h-5 w-5 stroke-[1.75]" />
          </button>
          <button
            type="button"
            title="放大"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center text-zinc-700 transition-colors hover:bg-zinc-50"
            onClick={() => toast.message('放大视图')}
          >
            <ZoomIn className="h-5 w-5 stroke-[1.75]" />
          </button>
          <button
            type="button"
            title="缩小"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center text-zinc-700 transition-colors hover:bg-zinc-50"
            onClick={() => toast.message('缩小视图')}
          >
            <ZoomOut className="h-5 w-5 stroke-[1.75]" />
          </button>
          <button
            type="button"
            title="图例与说明"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center text-zinc-700 transition-colors hover:bg-zinc-50"
            onClick={() => toast.message('图例与说明')}
          >
            <BookOpen className="h-5 w-5 stroke-[1.75]" />
          </button>
          <button
            type="button"
            title="设置"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-b-md rounded-t-none text-zinc-700 transition-colors hover:bg-zinc-50"
            onClick={() => toast.message('图谱设置')}
          >
            <Settings className="h-5 w-5 stroke-[1.75]" />
          </button>
        </div>

        <aside className="absolute bottom-2.5 right-2.5 top-2.5 z-10 flex w-[290px] flex-col border border-zinc-200 bg-white">
          <ScrollArea className="max-h-[calc(100dvh-11rem)]">
            <div className="border-b border-zinc-200 px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-zinc-500">节点</p>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-zinc-900">{panelDetail.titleId}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" className="rounded p-1 text-zinc-500 hover:bg-zinc-50" aria-label="展开" onClick={() => toast.message('全屏')}>
                    <Maximize2 className="h-4 w-4" />
                  </button>
                  <button type="button" className="rounded p-1 text-zinc-500 hover:bg-zinc-50" aria-label="分享" onClick={() => toast.message('分享')}>
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                <span>
                  Label：<span className="text-zinc-700">{selectedNode?.data.label ?? '—'}</span>
                </span>
                <span>
                  Size：<span className="text-zinc-700">{selectedNode?.data.size ?? '—'}</span>
                </span>
              </div>
            </div>

            <div className="border-b border-zinc-200 px-4 py-3">
              <p className="text-xs font-semibold text-zinc-800">属性</p>
              <dl className="mt-2 space-y-2 text-xs">
                <div className="flex gap-2">
                  <dt className="w-14 shrink-0 text-zinc-500">名称</dt>
                  <dd className="min-w-0 break-words text-zinc-700">{panelDetail.name}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-14 shrink-0 text-zinc-500">类型</dt>
                  <dd className="font-mono text-zinc-700">{panelDetail.type}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-14 shrink-0 text-zinc-500">来源</dt>
                  <dd className="break-all text-zinc-700">{panelDetail.source}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-14 shrink-0 text-zinc-500">段落ID</dt>
                  <dd className="break-all font-mono text-zinc-700">{panelDetail.paragraphId}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-14 shrink-0 align-top text-zinc-500">描述</dt>
                  <dd className="text-zinc-700 leading-5">{panelDetail.description}</dd>
                </div>
              </dl>
            </div>

            <div className="border-b border-zinc-200 px-4 py-3">
              <p className="text-xs font-semibold text-zinc-800">关系（父子级）</p>
              <div className="mt-2 space-y-2 text-xs">
                <div className="flex gap-2">
                  <span className="w-10 shrink-0 text-zinc-500">父级</span>
                  <span className="text-zinc-700">{panelDetail.parent}</span>
                </div>
                <div className="flex gap-2">
                  <span className="w-10 shrink-0 text-zinc-500">子集</span>
                  <span className="text-zinc-700">{panelDetail.children}</span>
                </div>
              </div>
            </div>

            <div className="px-4 py-3">
              <p className="text-xs font-semibold text-zinc-800">类型图例</p>
              <ul className="mt-2 space-y-2">
                {LEGEND.map(item => (
                  <li key={item.key} className="flex items-center gap-2 text-xs text-zinc-700">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          </ScrollArea>
        </aside>
      </div>
    </div>
  )
}
