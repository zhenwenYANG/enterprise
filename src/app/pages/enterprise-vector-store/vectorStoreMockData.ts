export type VectorFileRow = {
  id: string
  fileName: string
  archiveDir: string
  summary: string
  segmentMode: string
  ownerInitial: string
  lastModified: string
}

const SEGMENT_MODES = ['按字符块', '按页切块', '父子切块', '智能切块'] as const

export const MOCK_VECTOR_FILES: VectorFileRow[] = Array.from({ length: 24 }, (_, i) => ({
  id: `doc-${10000 + i}.html`,
  fileName:
    i % 4 === 0
      ? '城市桥梁养护技术规范摘要.html'
      : i % 4 === 1
        ? '路网监测设备接入说明.html'
        : i % 4 === 2
          ? '隧道巡检知识条目汇总.html'
          : '恶劣天气应急预案索引.html',
  archiveDir: i % 2 === 0 ? '养护知识库' : '桥梁知识库',
  summary:
    i % 3 === 0
      ? '收录养护频次、材料与作业安全要点，供检索与问答引用。'
      : i % 3 === 1
        ? '说明监测点位编码规则与数据上云接口约定。'
        : '结构化整理巡检项与处置预案条目，支持向量召回。',
  segmentMode: SEGMENT_MODES[i % SEGMENT_MODES.length],
  ownerInitial: ['杨', '赵', '顾'][i % 3],
  lastModified: `2025-${String((i % 9) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')} ${String(9 + (i % 8)).padStart(2, '0')}:${String((i * 3) % 60).padStart(2, '0')}:00`,
}))

export function getVectorFileRow(fileId: string): VectorFileRow | undefined {
  return MOCK_VECTOR_FILES.find(r => r.id === fileId)
}
