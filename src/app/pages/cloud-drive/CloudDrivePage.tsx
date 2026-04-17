import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Folder,
  HardDrive,
  LayoutGrid,
  RotateCw,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu'
import { cn } from '@/app/components/ui/utils'

const ROOT_LABEL = 'integrity-ds923'

type FolderDef = {
  id: string
  name: string
  children?: FolderDef[]
}

/** 左侧目录树（示意层级，与稿图一致可继续接 API） */
const FOLDER_TREE: FolderDef[] = [
  { id: 'applications', name: 'Applications' },
  { id: 'clouddrive-syn', name: 'CloudDrive-SYN' },
  { id: 'docker', name: 'docker' },
  { id: 'home', name: 'home' },
  { id: 'homes', name: 'homes' },
  { id: 'l1-external', name: 'L1-External' },
  {
    id: 'l2-departments',
    name: 'L2-Departments',
    children: [
      { id: 'recycle-root', name: '#recycle' },
      { id: 'agent', name: 'Agent' },
      {
        id: 'images',
        name: 'images',
        children: [
          { id: 'aimodel', name: 'aimodel' },
          { id: 'embedding-rerank', name: 'embedding-rerank' },
          { id: 'ocr', name: 'ocr' },
          { id: 'ollama-vllm', name: 'ollama-vllm' },
        ],
      },
      { id: 'llms', name: 'LLMs' },
    ],
  },
  { id: 'l4-algorithm', name: 'L4-Algorithm' },
  { id: 'l4-project', name: 'L4-Project' },
  { id: 'main', name: 'Main' },
  { id: 'web', name: 'web' },
  { id: 'web-packages', name: 'web_packages' },
]

type ContentItem = {
  id: string
  name: string
  kind: 'folder' | 'recycle'
}

/** 当前目录下展示的内容（默认 Applications 下仅有回收站） */
const FOLDER_CONTENT: Record<string, ContentItem[]> = {
  applications: [{ id: 'recycle', name: '#recycle', kind: 'recycle' }],
}

function findPathById(nodes: FolderDef[], id: string, trail: string[] = []): string[] | null {
  for (const n of nodes) {
    const next = [...trail, n.name]
    if (n.id === id) return next
    if (n.children?.length) {
      const hit = findPathById(n.children, id, next)
      if (hit) return hit
    }
  }
  return null
}

/** 从根到目标文件夹路径上的父级 id（不含目标自身），用于自动展开 */
function getAncestorFolderIds(nodes: FolderDef[], targetId: string, trail: string[] = []): string[] | null {
  for (const n of nodes) {
    if (n.id === targetId) return trail
    if (n.children?.length) {
      const hit = getAncestorFolderIds(n.children, targetId, [...trail, n.id])
      if (hit) return hit
    }
  }
  return null
}

/** 按名称筛选目录树，保留命中节点及其祖先链上的分支 */
function filterFolderTree(nodes: FolderDef[], q: string): FolderDef[] {
  const qn = q.trim().toLowerCase()
  if (!qn) return nodes
  const out: FolderDef[] = []
  for (const n of nodes) {
    const nameMatch = n.name.toLowerCase().includes(qn)
    const childList = n.children?.length ? filterFolderTree(n.children, q) : undefined
    if (nameMatch) {
      out.push(n)
    } else if (childList?.length) {
      out.push({ ...n, children: childList })
    }
  }
  return out
}

function collectFolderIdsWithChildren(nodes: FolderDef[]): string[] {
  const ids: string[] = []
  for (const n of nodes) {
    if (n.children?.length) {
      ids.push(n.id, ...collectFolderIdsWithChildren(n.children))
    }
  }
  return ids
}

function TreeRows({
  nodes,
  depth,
  expanded,
  onToggle,
  selectedId,
  onSelect,
}: {
  nodes: FolderDef[]
  depth: number
  expanded: Record<string, boolean>
  onToggle: (id: string) => void
  selectedId: string
  onSelect: (id: string) => void
}) {
  return (
    <ul
      role={depth === 0 ? 'tree' : 'group'}
      className={cn('space-y-0.5', depth > 0 && 'mt-0.5 border-l border-zinc-100 pl-1.5')}
    >
      {nodes.map(node => {
        const hasChildren = Boolean(node.children?.length)
        const open = Boolean(hasChildren && (expanded[node.id] ?? false))
        return (
          <li key={node.id} role="treeitem" aria-expanded={hasChildren ? open : undefined}>
            <div
              className={cn(
                'flex min-w-0 items-center rounded-md text-sm',
                selectedId === node.id ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-50',
              )}
              style={{ paddingLeft: `${depth * 12}px` }}
            >
              <div className="flex h-8 w-6 shrink-0 items-center justify-center">
                {hasChildren ? (
                  <button
                    type="button"
                    className="flex h-6 w-6 items-center justify-center rounded text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                    onClick={e => {
                      e.stopPropagation()
                      onToggle(node.id)
                    }}
                    aria-expanded={open}
                    aria-label={open ? '折叠' : '展开'}
                  >
                    {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>
                ) : (
                  <span className="inline-block w-6" aria-hidden />
                )}
              </div>
              <button
                type="button"
                className={cn(
                  'flex min-w-0 flex-1 items-center gap-2 py-1.5 pl-0 pr-2 text-left text-sm font-normal leading-5',
                  selectedId === node.id && 'font-medium text-zinc-900',
                )}
                onClick={() => onSelect(node.id)}
              >
                <Folder className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden />
                <span className="truncate">{node.name}</span>
              </button>
            </div>
            {hasChildren && open ? (
              <TreeRows
                nodes={node.children!}
                depth={depth + 1}
                expanded={expanded}
                onToggle={onToggle}
                selectedId={selectedId}
                onSelect={onSelect}
              />
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

export function CloudDrivePage() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'l2-departments': true,
    images: true,
  })
  const [selectedId, setSelectedId] = useState('applications')
  const [history, setHistory] = useState<string[]>(['applications'])
  const [future, setFuture] = useState<string[]>([])
  const [favorite, setFavorite] = useState(false)
  const [search, setSearch] = useState('')
  const [sidebarFolderQuery, setSidebarFolderQuery] = useState('')

  const filteredFolderTree = useMemo(
    () => filterFolderTree(FOLDER_TREE, sidebarFolderQuery),
    [sidebarFolderQuery],
  )

  useEffect(() => {
    const ancestors = getAncestorFolderIds(FOLDER_TREE, selectedId)
    if (!ancestors?.length) return
    setExpanded(prev => {
      const next = { ...prev }
      for (const id of ancestors) next[id] = true
      return next
    })
  }, [selectedId])

  /** 侧栏搜索时展开筛选结果中所有含子节点的目录，便于一眼看到匹配路径 */
  useEffect(() => {
    const q = sidebarFolderQuery.trim()
    if (!q) return
    const ids = collectFolderIdsWithChildren(filteredFolderTree)
    if (!ids.length) return
    setExpanded(prev => {
      const next = { ...prev }
      for (const id of ids) next[id] = true
      return next
    })
  }, [sidebarFolderQuery, filteredFolderTree])

  const pathLabel = useMemo(() => {
    const p = findPathById(FOLDER_TREE, selectedId)
    if (!p?.length) return ROOT_LABEL
    return p.join(' / ')
  }, [selectedId])

  const pathSegments = useMemo(() => findPathById(FOLDER_TREE, selectedId) ?? [], [selectedId])

  const contentItems = useMemo(() => {
    const fromMap = FOLDER_CONTENT[selectedId]
    if (fromMap?.length) return fromMap
    return [] as ContentItem[]
  }, [selectedId])

  const itemCount = contentItems.length

  const goToFolder = useCallback((id: string) => {
    setSelectedId(id)
    setHistory(h => {
      if (h[h.length - 1] === id) return h
      return [...h, id]
    })
    setFuture([])
  }, [])

  const goBack = useCallback(() => {
    setHistory(h => {
      if (h.length <= 1) return h
      const next = h.slice(0, -1)
      const leaving = h[h.length - 1]!
      setFuture(f => [leaving, ...f])
      setSelectedId(next[next.length - 1]!)
      return next
    })
  }, [])

  const goForward = useCallback(() => {
    setFuture(f => {
      if (!f.length) return f
      const [nextId, ...rest] = f
      if (!nextId) return f
      setSelectedId(nextId)
      setHistory(h => [...h, nextId])
      return rest
    })
  }, [])

  const canBack = history.length > 1
  const canForward = future.length > 0

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full bg-white">
      <aside className="flex w-[280px] shrink-0 flex-col border-r border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 p-2.5">
          <div className="flex items-center gap-2">
            <HardDrive className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-zinc-900">企业云盘</div>
              <div className="truncate text-xs leading-4 text-zinc-500">{ROOT_LABEL}</div>
            </div>
          </div>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={sidebarFolderQuery}
              onChange={e => setSidebarFolderQuery(e.target.value)}
              placeholder="搜索文件夹"
              className="h-9 border-zinc-200 pl-9 text-sm placeholder:text-zinc-400"
              aria-label="搜索文件夹"
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
          {filteredFolderTree.length === 0 ? (
            <div className="px-2 py-6 text-center text-sm text-zinc-500">无匹配文件夹</div>
          ) : (
            <TreeRows
              nodes={filteredFolderTree}
              depth={0}
              expanded={expanded}
              onToggle={id =>
                setExpanded(e => ({
                  ...e,
                  [id]: !(e[id] ?? false),
                }))
              }
              selectedId={selectedId}
              onSelect={goToFolder}
            />
          )}
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* 第一栏：前进后退、刷新、路径、收藏、搜索、视图 */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 px-2.5 py-2">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 border-zinc-200"
              disabled={!canBack}
              onClick={goBack}
              aria-label="后退"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 border-zinc-200"
              disabled={!canForward}
              onClick={goForward}
              aria-label="前进"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 border-zinc-200"
              aria-label="刷新"
              onClick={() => {
                /* 占位：接刷新列表 */
              }}
            >
              <RotateCw className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50/80 px-3 py-1.5">
            <span className="min-w-0 truncate text-sm text-zinc-700" title={pathLabel}>
              {pathSegments.length ? pathSegments.join(' / ') : ROOT_LABEL}
            </span>
            <button
              type="button"
              className="ml-auto shrink-0 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              aria-label={favorite ? '取消收藏' : '收藏路径'}
              aria-pressed={favorite}
              onClick={() => setFavorite(f => !f)}
            >
              <Star className={cn('h-4 w-4', favorite && 'fill-amber-400 text-amber-500')} />
            </button>
          </div>

          <div className="relative w-full min-w-[200px] max-w-md flex-[0.4]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="搜索"
              className="h-9 border-zinc-200 pl-9 text-sm placeholder:text-zinc-400"
            />
          </div>

          <Button type="button" variant="outline" size="icon" className="h-9 w-9 shrink-0 border-zinc-200" aria-label="切换视图">
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>

        {/* 第二栏：新建、更新、操作、工具、设置 */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 px-2.5 py-2">
          {(
            [
              { label: '新建', items: ['文件夹', '文件', '从模板创建'] },
              { label: '更新', items: ['同步此文件夹', '检查更新'] },
              { label: '操作', items: ['复制', '移动', '重命名', '删除'] },
              { label: '工具', items: ['批量重命名', '校验和'] },
            ] as const
          ).map(menu => (
            <DropdownMenu key={menu.label}>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1 border-zinc-200 bg-zinc-50/80 text-zinc-900 hover:bg-zinc-100"
                >
                  {menu.label}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-[10rem]">
                {menu.items.map(it => (
                  <DropdownMenuItem key={it} className="cursor-pointer">
                    {it}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1 border-zinc-200 bg-zinc-50/80 text-zinc-900 hover:bg-zinc-100"
              >
                设置
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[10rem]">
              <DropdownMenuItem className="cursor-pointer">显示选项</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">默认排序</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">关于云盘</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* 内容区 */}
        <div className="min-h-0 flex-1 overflow-auto p-4">
          {contentItems.length === 0 ? (
            <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-zinc-500">此文件夹为空</div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {contentItems.map(item => (
                <button
                  key={item.id}
                  type="button"
                  className="flex flex-col items-center gap-2 rounded-lg border border-zinc-200 bg-white p-4 text-center transition-colors hover:bg-zinc-50"
                >
                  {item.kind === 'recycle' ? (
                    <Trash2 className="h-10 w-10 text-sky-600" strokeWidth={1.25} />
                  ) : (
                    <Folder className="h-10 w-10 text-amber-500" strokeWidth={1.25} />
                  )}
                  <span className="w-full truncate text-sm text-zinc-600">{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-zinc-200 bg-white px-3 py-2 text-right text-xs text-zinc-500">
          {itemCount} 项
        </div>
      </div>
    </div>
  )
}
