import { MarkerType, type Edge, type Node } from '@xyflow/react'

const STROKE = '#27272a'
const ARROW = {
  type: MarkerType.ArrowClosed as const,
  width: 22,
  height: 22,
  color: STROKE,
}

const C = {
  org: '#7c3ad6',
  person: '#22c55e',
  geo: '#f97316',
  category: '#3b82f6',
  event: '#eab308',
} as const

export type GraphBlobData = {
  label: string
  size: number
  color: string
  kind: 'org' | 'person' | 'geo' | 'category' | 'event'
}

function edge(id: string, source: string, target: string, label?: string): Edge {
  return {
    id,
    source,
    target,
    label,
    style: { stroke: STROKE, strokeWidth: 2.5 },
    markerEnd: ARROW,
    labelStyle: { fill: '#52525b', fontSize: 12, fontWeight: 500 },
    labelBgStyle: { fill: '#ffffff', fillOpacity: 0.95 },
    labelBgPadding: [4, 6] as [number, number],
  }
}

/** 根据分段方式返回不同拓扑的示意知识图（点击文件后展开） */
export function buildKnowledgeGraph(
  segmentMode: string,
  fileDisplayName: string,
): { nodes: Node<GraphBlobData>[]; edges: Edge[] } {
  const rootLabel = fileDisplayName.replace(/\.[^.]+$/, '') || '当前文件'
  const root: GraphBlobData = {
    label: rootLabel,
    size: 52,
    color: C.org,
    kind: 'org',
  }

  // 默认：智能切块 — 星型围绕根
  if (segmentMode === '按字符块') {
    const nodes: Node<GraphBlobData>[] = [
      { id: 'k0', position: { x: 40, y: 220 }, type: 'graphBlob', data: root },
      { id: 'k1', position: { x: 220, y: 120 }, type: 'graphBlob', data: { label: 'chunk-001', size: 28, color: C.category, kind: 'category' } },
      { id: 'k2', position: { x: 220, y: 220 }, type: 'graphBlob', data: { label: 'chunk-002', size: 28, color: C.category, kind: 'category' } },
      { id: 'k3', position: { x: 220, y: 320 }, type: 'graphBlob', data: { label: 'chunk-003', size: 28, color: C.category, kind: 'category' } },
      { id: 'k4', position: { x: 400, y: 160 }, type: 'graphBlob', data: { label: '向量片段 A', size: 22, color: C.person, kind: 'person' } },
      { id: 'k5', position: { x: 400, y: 280 }, type: 'graphBlob', data: { label: '向量片段 B', size: 22, color: C.person, kind: 'person' } },
    ]
    const edges: Edge[] = [
      edge('e0', 'k0', 'k1', '字符块'),
      edge('e1', 'k0', 'k2', '字符块'),
      edge('e2', 'k0', 'k3', '字符块'),
      edge('e3', 'k1', 'k4'),
      edge('e4', 'k2', 'k5'),
    ]
    return { nodes, edges }
  }

  if (segmentMode === '按页切块') {
    const nodes: Node<GraphBlobData>[] = [
      { id: 'p0', position: { x: 60, y: 200 }, type: 'graphBlob', data: root },
      { id: 'p1', position: { x: 240, y: 120 }, type: 'graphBlob', data: { label: '第 1 页', size: 32, color: C.geo, kind: 'geo' } },
      { id: 'p2', position: { x: 240, y: 200 }, type: 'graphBlob', data: { label: '第 2 页', size: 32, color: C.geo, kind: 'geo' } },
      { id: 'p3', position: { x: 240, y: 280 }, type: 'graphBlob', data: { label: '第 3 页', size: 32, color: C.geo, kind: 'geo' } },
      { id: 'p4', position: { x: 440, y: 200 }, type: 'graphBlob', data: { label: '页内切块', size: 24, color: C.event, kind: 'event' } },
    ]
    const edges: Edge[] = [
      edge('pe0', 'p0', 'p1'),
      edge('pe1', 'p0', 'p2'),
      edge('pe2', 'p0', 'p3'),
      edge('pe3', 'p2', 'p4', '分页'),
    ]
    return { nodes, edges }
  }

  if (segmentMode === '父子切块') {
    const nodes: Node<GraphBlobData>[] = [
      { id: 't0', position: { x: 280, y: 40 }, type: 'graphBlob', data: root },
      { id: 't1', position: { x: 120, y: 200 }, type: 'graphBlob', data: { label: '父段落 P1', size: 34, color: C.category, kind: 'category' } },
      { id: 't2', position: { x: 120, y: 360 }, type: 'graphBlob', data: { label: '父段落 P2', size: 34, color: C.category, kind: 'category' } },
      { id: 't3', position: { x: 340, y: 200 }, type: 'graphBlob', data: { label: '子块 c1', size: 24, color: C.person, kind: 'person' } },
      { id: 't4', position: { x: 460, y: 260 }, type: 'graphBlob', data: { label: '子块 c2', size: 24, color: C.person, kind: 'person' } },
      { id: 't5', position: { x: 340, y: 360 }, type: 'graphBlob', data: { label: '子块 c3', size: 24, color: C.person, kind: 'person' } },
    ]
    const edges: Edge[] = [
      edge('te0', 't0', 't1', '父子'),
      edge('te1', 't0', 't2', '父子'),
      edge('te2', 't1', 't3'),
      edge('te3', 't1', 't4'),
      edge('te4', 't2', 't5'),
    ]
    return { nodes, edges }
  }

  // 智能切块 / 其他：多簇语义节点
  const nodes: Node<GraphBlobData>[] = [
    { id: 's0', position: { x: 320, y: 180 }, type: 'graphBlob', data: root },
    { id: 's1', position: { x: 120, y: 80 }, type: 'graphBlob', data: { label: '节点名称', size: 34, color: C.person, kind: 'person' } },
    { id: 's2', position: { x: 120, y: 260 }, type: 'graphBlob', data: { label: '语义簇 A', size: 30, color: C.category, kind: 'category' } },
    { id: 's3', position: { x: 520, y: 80 }, type: 'graphBlob', data: { label: '语义簇 B', size: 30, color: C.geo, kind: 'geo' } },
    { id: 's4', position: { x: 520, y: 280 }, type: 'graphBlob', data: { label: 'chunk 引用', size: 26, color: C.event, kind: 'event' } },
    { id: 's5', position: { x: 320, y: 380 }, type: 'graphBlob', data: { label: '嵌入摘要', size: 28, color: C.category, kind: 'category' } },
  ]
  const edges: Edge[] = [
    edge('se0', 's0', 's1', 'XXXX'),
    edge('se1', 's0', 's2', 'XXXX'),
    edge('se2', 's0', 's3', 'XXXX'),
    edge('se3', 's0', 's4'),
    edge('se4', 's2', 's5'),
    edge('se5', 's4', 's5'),
  ]
  return { nodes, edges }
}

export const KNOWLEDGE_DETAIL_DEFAULT = {
  parent: '黄荣华',
  childrenPrimary: '黄荣华',
  childrenSecondary: '黄荣华',
} as const
