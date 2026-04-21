import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  ChevronRight,
  Database,
  Folder,
  LayoutGrid,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  SwitchCamera,
} from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Input } from '@/app/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { Button } from '@/app/components/ui/button'
import { cn } from '@/app/components/ui/utils'
import { ToolRegistrationDatasetListColumn } from '@/app/pages/tool-registration/ToolRegistrationDatasetListColumn'
import {
  DATASET_LIST,
} from '@/app/pages/tool-registration/toolRegistrationDatasetMock'

type DetailTab = 'data' | 'er' | 'deploy'

function TreeLine({ depth, children }: { depth: number; children: React.ReactNode }) {
  return <div className={cn('flex flex-col gap-1', depth > 0 && 'pl-5')}>{children}</div>
}

function TreeRow({
  icon: Icon,
  label,
  trailing,
  rowClassName,
  depth,
  defaultOpen = true,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  trailing?: React.ReactNode
  rowClassName?: string
  depth: number
  defaultOpen?: boolean
  children?: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const hasChildren = Boolean(children)

  return (
    <TreeLine depth={depth}>
      <div
        className={cn(
          'flex h-8 items-center gap-1.5 rounded-md px-1.5 text-sm text-zinc-800',
          rowClassName,
        )}
      >
        {hasChildren ? (
          <button
            type="button"
            className="flex size-4 shrink-0 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
          >
            <ChevronRight className={cn('h-4 w-4 transition-transform', open && 'rotate-90')} />
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
          <span className="truncate">{label}</span>
        </div>
        {trailing}
      </div>
      {hasChildren && open ? children : null}
    </TreeLine>
  )
}

function ConnectionHostRow({
  host,
  badge,
  depth,
  children,
}: {
  host: string
  badge: string
  depth: number
  children?: React.ReactNode
}) {
  return (
    <TreeRow
      depth={depth}
      icon={Database}
      label={host}
      trailing={<span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-400">{badge}</span>}
    >
      {children}
    </TreeRow>
  )
}

export function ToolRegistrationDatasetView() {
  const navigate = useNavigate()
  const [detailTab, setDetailTab] = useState<DetailTab>('data')
  const [selectedId, setSelectedId] = useState(DATASET_LIST[0]?.id ?? '')

  const selected = useMemo(
    () => DATASET_LIST.find(d => d.id === selectedId) ?? DATASET_LIST[0],
    [selectedId],
  )

  if (!selected) {
    return null
  }

  const goDeploy = () => {
    navigate(`/tool-registration/dataset/deploy?datasetId=${encodeURIComponent(selected.id)}`)
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 bg-white">
      <ToolRegistrationDatasetListColumn selectedId={selectedId} onSelectedIdChange={setSelectedId} />

      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-[60px] py-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-zinc-700">数据视图（Visual Model）</p>
          <Tabs value={detailTab} onValueChange={v => setDetailTab(v as DetailTab)}>
            <TabsList className="h-auto gap-0 rounded-lg bg-zinc-100 p-0.5">
              <TabsTrigger value="data" className="rounded-md px-2 py-px text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                数据
              </TabsTrigger>
              <TabsTrigger value="er" className="rounded-md px-2 py-px text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                ER关系
              </TabsTrigger>
              <TabsTrigger
                value="deploy"
                className="rounded-md px-2 py-px text-xs font-medium text-zinc-500 data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm"
              >
                部署
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {detailTab === 'data' ? (
          <>
            <p className="mt-4 text-base leading-6 text-zinc-500">元信息</p>
            <div className="mt-2 space-y-4 rounded-[10px] border border-zinc-200 p-2.5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-1">
                <div className="flex flex-1 flex-col gap-0.5 text-sm leading-5">
                  <span className="font-medium text-zinc-900">数据集名称</span>
                  <span className="text-zinc-500">用于视图智能体快速检索</span>
                </div>
                <div className="flex min-h-9 flex-1 items-center rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900">
                  {selected.name}
                </div>
              </div>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-1">
                <div className="flex flex-1 flex-col gap-0.5 text-sm leading-5">
                  <span className="font-medium text-zinc-900">数据集描述</span>
                  <span className="text-zinc-500">用于视图智能体判别是否使用该数据集进行查询</span>
                </div>
                <div className="flex min-h-[72px] flex-1 items-start rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm leading-5 text-zinc-900">
                  {selected.description}
                </div>
              </div>
            </div>

            <p className="mt-6 text-base leading-6 text-zinc-500">数据连接</p>
            <div className="mt-2 space-y-2 rounded-[10px] border border-zinc-200 p-2.5">
              <div className="flex h-[46px] items-center justify-between gap-2 pr-1">
                <div className="relative flex min-h-9 min-w-0 flex-1 items-center rounded-lg bg-zinc-50 pl-3 pr-2">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <Input
                    readOnly
                    placeholder="搜索设置"
                    className="h-9 cursor-default border-0 bg-transparent pl-9 pr-2 text-sm shadow-none placeholder:text-zinc-500 focus-visible:ring-0"
                  />
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="添加">
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="刷新">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="切换">
                    <SwitchCamera className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="px-3 pb-2">
                <ConnectionHostRow host="@192.168.1.1" badge="3 of 3" depth={0}>
                  <div className="space-y-1 pl-2">
                    <TreeRow depth={1} icon={Database} label="information" defaultOpen={false} />
                    <TreeRow depth={1} icon={Database} label="schemaperformance_schema" defaultOpen={false} />
                    <TreeRow depth={1} icon={Database} label="integrity" rowClassName="bg-zinc-100">
                      <div className="space-y-1">
                        <TreeRow depth={2} icon={Folder} label="表" defaultOpen>
                          <div className="space-y-1">
                            <div className="flex h-8 items-center gap-1.5 rounded-md px-1.5 pl-6 text-sm text-zinc-800">
                              <Checkbox defaultChecked className="size-4" aria-label="chart1" />
                              <LayoutGrid className="h-3.5 w-3.5 text-zinc-500" />
                              <span>chart1</span>
                            </div>
                            <div className="flex h-8 items-center gap-1.5 rounded-md px-1.5 pl-6 text-sm text-zinc-800">
                              <Checkbox defaultChecked className="size-4" aria-label="chart2" />
                              <LayoutGrid className="h-3.5 w-3.5 text-zinc-500" />
                              <span>chart2</span>
                            </div>
                            <div className="flex h-8 items-center gap-1.5 rounded-md px-1.5 pl-6 text-sm text-zinc-800">
                              <Checkbox defaultChecked className="size-4" aria-label="chart3" />
                              <LayoutGrid className="h-3.5 w-3.5 text-zinc-500" />
                              <span>chart3</span>
                            </div>
                          </div>
                        </TreeRow>
                        <TreeRow depth={2} icon={Folder} label="视图" defaultOpen={false} />
                        <TreeRow depth={2} icon={Folder} label="存储过程" defaultOpen={false} />
                        <TreeRow depth={2} icon={Folder} label="触发器" defaultOpen={false} />
                        <TreeRow depth={2} icon={Folder} label="查询" defaultOpen={false} />
                      </div>
                    </TreeRow>
                  </div>
                </ConnectionHostRow>

                <ConnectionHostRow host="@192.168.2.1" badge="3 of 3" depth={0} />
                <ConnectionHostRow host="@192.168.2.2" badge="1 of 3" depth={0} />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2.5">
              <p className="min-w-0 flex-1 text-base leading-6 text-zinc-500">数据更新</p>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-zinc-500">
                <Sparkles className="h-4 w-4" />
              </Button>
              <span className="shrink-0 text-xs text-zinc-500">系统提示词</span>
            </div>

            <div className="mt-2 space-y-4 rounded-[10px] border border-zinc-200 p-2.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-0.5 text-sm leading-5">
                  <p className="font-medium text-zinc-900">更新部署</p>
                  <p className="text-zinc-500">
                    当数据集连接发生修改或增加时，需重新更新部署。注意：更新部署会对原先已上线数据内容、图表生成影响，可以使用新增数据集方式测试后替换现有数据集
                  </p>
                </div>
                <Button type="button" variant="secondary" className="h-9 shrink-0 rounded-lg px-4" onClick={goDeploy}>
                  生成
                </Button>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-0.5 text-sm leading-5">
                  <p className="font-medium text-zinc-900">删除部署</p>
                  <p className="text-zinc-500">一旦你删除这个部署的数据集，你将无法找回</p>
                </div>
                <Button type="button" variant="destructive" className="h-9 shrink-0 rounded-lg px-4">
                  删除
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-12 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-200 py-16">
            <p className="text-sm text-zinc-500">{detailTab === 'er' ? 'ER 关系图' : '部署说明'}</p>
            <p className="mt-1 text-xs text-zinc-400">内容将在后续版本接入</p>
          </div>
        )}
      </div>
    </div>
  )
}
