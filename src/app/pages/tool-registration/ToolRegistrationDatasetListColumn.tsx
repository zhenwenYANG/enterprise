import { useMemo, useState } from 'react'
import { Database, Plus, Search } from 'lucide-react'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import { cn } from '@/app/components/ui/utils'
import {
  DATASET_LIST,
  type DatasetListItem,
} from '@/app/pages/tool-registration/toolRegistrationDatasetMock'

function StatusBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex min-h-6 shrink-0 items-center rounded-lg bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
      {label}
    </span>
  )
}

export function DatasetListRow({
  item,
  active,
  onSelect,
}: {
  item: DatasetListItem
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full gap-3 border-b border-zinc-100 p-4 text-left transition-colors',
        active ? 'border-r-4 border-r-blue-500 bg-white' : 'bg-zinc-50 hover:bg-zinc-100',
      )}
    >
      <Database className="mt-0.5 h-6 w-6 shrink-0 text-zinc-500" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className={cn('text-sm font-medium leading-5', active ? 'text-zinc-900' : 'text-zinc-500')}>{item.name}</p>
        <p className="text-sm leading-5 text-zinc-500">{item.description}</p>
      </div>
      <StatusBadge label={item.statusLabel} />
    </button>
  )
}

type Props = {
  /** 受控：外部选中项（如来自路由 query） */
  selectedId: string
  onSelectedIdChange: (id: string) => void
}

/**
 * 工具注册 · 数据 Tab 中栏：数据集列表（Figma ~356px）
 */
export function ToolRegistrationDatasetListColumn({ selectedId, onSelectedIdChange }: Props) {
  const [listQuery, setListQuery] = useState('')

  const filteredList = useMemo(() => {
    const q = listQuery.trim().toLowerCase()
    if (!q) return DATASET_LIST
    return DATASET_LIST.filter(
      d => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q),
    )
  }, [listQuery])

  return (
    <div className="flex w-[356px] shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex items-center gap-2.5 px-2.5 py-2.5">
        <div className="relative flex min-h-9 min-w-0 flex-1 items-center rounded-lg bg-zinc-50 pl-3 pr-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={listQuery}
            onChange={e => setListQuery(e.target.value)}
            placeholder="搜索设置"
            className="h-9 border-0 bg-transparent pl-9 pr-2 text-sm shadow-none placeholder:text-zinc-500 focus-visible:ring-0"
          />
        </div>
        <Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0 rounded-lg text-zinc-500 hover:text-zinc-900" aria-label="新建">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {filteredList.map(item => (
          <DatasetListRow
            key={item.id}
            item={item}
            active={item.id === selectedId}
            onSelect={() => onSelectedIdChange(item.id)}
          />
        ))}
      </div>
    </div>
  )
}
