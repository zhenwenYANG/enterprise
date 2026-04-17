export type DatasetTableColumnKey =
  | 'id'
  | 'name'
  | 'strategy'
  | 'desc'
  | 'owner'
  | 'created'
  | 'status'

export const DATASET_TABLE_COLUMNS: { key: DatasetTableColumnKey; label: string }[] = [
  { key: 'id', label: '数集ID' },
  { key: 'name', label: '数集名称' },
  { key: 'strategy', label: '评估策略' },
  { key: 'desc', label: '数集描述' },
  { key: 'owner', label: '所有者' },
  { key: 'created', label: '创建时间' },
  { key: 'status', label: '状态' },
]

export function createDefaultColumnVisibility(): Record<DatasetTableColumnKey, boolean> {
  return Object.fromEntries(DATASET_TABLE_COLUMNS.map(c => [c.key, true])) as Record<
    DatasetTableColumnKey,
    boolean
  >
}

export function countVisibleColumns(v: Record<DatasetTableColumnKey, boolean>): number {
  return DATASET_TABLE_COLUMNS.filter(c => v[c.key]).length
}

/** 与列表表头列宽一致，用于动态 min-width */
export const DATASET_COLUMN_WIDTH_PX: Record<DatasetTableColumnKey, number> = {
  id: 240,
  name: 210,
  strategy: 210,
  desc: 280,
  owner: 210,
  created: 210,
  status: 210,
}

export function datasetTableMinWidthPx(
  visibility: Record<DatasetTableColumnKey, boolean>,
  checkboxWidthPx = 40,
): number {
  const data = DATASET_TABLE_COLUMNS.filter(c => visibility[c.key]).reduce(
    (s, c) => s + DATASET_COLUMN_WIDTH_PX[c.key],
    0,
  )
  return checkboxWidthPx + data
}
