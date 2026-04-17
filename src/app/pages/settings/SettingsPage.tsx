import { useState, type ReactNode } from 'react'
import { ChevronDown, CloudCog, Fingerprint, Search, Telescope, Terminal } from 'lucide-react'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/app/components/ui/collapsible'
import { Input } from '@/app/components/ui/input'
import { Switch } from '@/app/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { cn } from '@/app/components/ui/utils'
import { SettingsAgentDocPanel } from './SettingsAgentDocPanel'
import { SettingsUnifiedIdentityPage } from './SettingsUnifiedIdentityPage'

export type SettingsMainView = 'default' | 'agent-yunpan' | 'agent-file-index' | 'unified-identity'
type UpdateCell =
  | { kind: 'text'; value: string }
  | { kind: 'link'; label: string }

type ProductRow = {
  id: string
  name: string
  currentVersion: UpdateCell
  versionUpdate: UpdateCell
  channel: string
  autoUpdate: boolean
}

const PRODUCT_ROWS: ProductRow[] = [
  {
    id: 'algo',
    name: '算法中台',
    currentVersion: { kind: 'text', value: '0.26.13.01' },
    versionUpdate: { kind: 'text', value: '已是最新版本' },
    channel: '产品官方',
    autoUpdate: true,
  },
  {
    id: 'label',
    name: '智能标注',
    currentVersion: { kind: 'text', value: '0.26.13.01' },
    versionUpdate: { kind: 'link', label: '更新到 0.26.15.01' },
    channel: '产品官方',
    autoUpdate: false,
  },
  {
    id: 'agent',
    name: '企业智能体',
    currentVersion: { kind: 'text', value: '0.26.13.01' },
    versionUpdate: { kind: 'text', value: '已是最新版本' },
    channel: '产品官方',
    autoUpdate: false,
  },
  {
    id: 'uav',
    name: '低空慧飞巡',
    currentVersion: { kind: 'link', label: '安装' },
    versionUpdate: { kind: 'text', value: '-' },
    channel: '集团自建',
    autoUpdate: false,
  },
]

function FilterGroupTitle({
  title,
  open,
  onOpenChange,
  children,
}: {
  title: string
  open?: boolean
  onOpenChange?: (o: boolean) => void
  children?: ReactNode
}) {
  return (
    <Collapsible open={open} onOpenChange={onOpenChange} className="w-full border-b border-zinc-200">
      <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left transition-colors hover:bg-zinc-50">
        <span className="truncate text-xs font-semibold text-zinc-800">{title}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      {children ? (
        <CollapsibleContent className="px-3 pb-2 data-[state=closed]:animate-none">
          {children}
        </CollapsibleContent>
      ) : null}
    </Collapsible>
  )
}

function SettingsFilterSidebar({
  mainView,
  onMainView,
  openAgent,
  onOpenAgentChange,
}: {
  mainView: SettingsMainView
  onMainView: (v: SettingsMainView) => void
  openAgent: boolean
  onOpenAgentChange: (v: boolean) => void
}) {
  const [openAlgo, setOpenAlgo] = useState(false)
  const [openLabel, setOpenLabel] = useState(false)
  const [openUav, setOpenUav] = useState(false)
  const [openPanel, setOpenPanel] = useState(false)

  const installActive = mainView === 'default'
  const identityActive = mainView === 'unified-identity'

  return (
    <aside className="flex h-full min-h-0 w-[280px] shrink-0 flex-col overflow-hidden border-r border-zinc-200 bg-white p-2.5">
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
        <div className="relative shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            readOnly
            placeholder="搜索设置"
            className="h-9 rounded-lg border-zinc-200 bg-zinc-50 pl-9 text-sm placeholder:text-zinc-400"
          />
        </div>

        <div className="shrink-0 px-1 py-0.5">
          <Button
            type="button"
            variant="ghost"
            className="h-9 w-full justify-start gap-2 rounded-lg bg-zinc-50 px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100"
            onClick={() => onMainView('default')}
          >
            <Telescope className="h-4 w-4 shrink-0 text-zinc-700" aria-hidden />
            产品概览
          </Button>
        </div>

        <div className="flex shrink-0 flex-col gap-0">
          <FilterGroupTitle title="算法中台" open={openAlgo} onOpenChange={setOpenAlgo} />
          <FilterGroupTitle title="众包标注" open={openLabel} onOpenChange={setOpenLabel} />
          <Collapsible open={openAgent} onOpenChange={onOpenAgentChange} className="w-full border-b border-zinc-200">
            <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-zinc-50">
              <span className="text-xs font-semibold text-zinc-800">企业智能体</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col gap-1 px-3 pb-2 data-[state=closed]:animate-none">
              <button
                type="button"
                onClick={() => onMainView('agent-yunpan')}
                className={cn(
                  'flex w-full items-center gap-[5px] rounded px-2.5 py-0.5 text-left text-xs leading-4 transition-colors',
                  mainView === 'agent-yunpan'
                    ? 'bg-zinc-300 font-normal text-zinc-900 shadow-sm'
                    : 'bg-zinc-200 font-normal text-zinc-800 shadow-none hover:bg-zinc-200/90',
                )}
              >
                <CloudCog className="h-4 w-4 shrink-0 text-zinc-700" aria-hidden />
                云盘目录
              </button>
              <button
                type="button"
                onClick={() => onMainView('agent-file-index')}
                className={cn(
                  'flex w-full items-center gap-[5px] rounded px-2.5 py-0.5 text-left text-xs leading-4 transition-colors',
                  mainView === 'agent-file-index'
                    ? 'bg-zinc-300 font-normal text-zinc-900 shadow-sm'
                    : 'bg-zinc-200 font-normal text-zinc-800 shadow-none hover:bg-zinc-200/90',
                )}
              >
                <CloudCog className="h-4 w-4 shrink-0 text-zinc-700" aria-hidden />
                文件索引
              </button>
            </CollapsibleContent>
          </Collapsible>
          <FilterGroupTitle title="低空慧飞巡" open={openUav} onOpenChange={setOpenUav} />
        </div>

        <div className="mt-10 flex shrink-0 flex-col gap-2.5">
          <FilterGroupTitle title="产品面板" open={openPanel} onOpenChange={setOpenPanel} />
          <div className="px-1 py-0.5">
            <Button
              type="button"
              variant="ghost"
              aria-current={installActive ? 'page' : undefined}
              onClick={() => onMainView('default')}
              className={cn(
                'h-9 w-full justify-start gap-2 rounded-lg px-4 text-sm font-medium text-zinc-900',
                installActive ? 'bg-zinc-300 hover:bg-zinc-300' : 'hover:bg-zinc-50',
              )}
            >
              <Terminal className={cn('h-4 w-4 shrink-0', installActive ? 'text-zinc-900' : 'text-zinc-600')} />
              安装卸载
            </Button>
          </div>
          <div className="px-1 py-0.5">
            <Button
              type="button"
              variant="ghost"
              aria-current={identityActive ? 'page' : undefined}
              onClick={() => onMainView('unified-identity')}
              className={cn(
                'h-9 w-full justify-start gap-2 rounded-lg px-4 text-sm font-medium text-zinc-900',
                identityActive ? 'bg-zinc-300 hover:bg-zinc-300' : 'hover:bg-zinc-50',
              )}
            >
              <Fingerprint className={cn('h-4 w-4 shrink-0', identityActive ? 'text-zinc-900' : 'text-zinc-600')} />
              统一身份
            </Button>
          </div>
        </div>
      </div>
    </aside>
  )
}

function UpdateCellView({ cell }: { cell: UpdateCell }) {
  if (cell.kind === 'text') {
    return (
      <span className="text-sm font-normal leading-5 text-zinc-500 tabular-nums">{cell.value}</span>
    )
  }
  return (
    <button
      type="button"
      className="text-sm font-normal leading-5 text-blue-600 hover:underline"
      onClick={e => e.preventDefault()}
    >
      {cell.label}
    </button>
  )
}

export function SettingsPage() {
  const [mainView, setMainView] = useState<SettingsMainView>('default')
  const [openAgent, setOpenAgent] = useState(true)
  const [tab, setTab] = useState('upgrade')
  const [auto, setAuto] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PRODUCT_ROWS.map(r => [r.id, r.autoUpdate])),
  )

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full bg-white">
      <SettingsFilterSidebar
        mainView={mainView}
        onMainView={setMainView}
        openAgent={openAgent}
        onOpenAgentChange={setOpenAgent}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2.5 overflow-hidden p-2.5">
        {mainView === 'default' ? (
        <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col gap-2.5">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
            <TabsList className="h-auto gap-0 rounded-[10px] bg-zinc-100 p-[3px] shadow-none">
              <TabsTrigger
                value="upgrade"
                className="rounded-[10px] px-2 py-1 text-xs font-normal text-zinc-900 data-[state=active]:bg-white data-[state=active]:shadow-none"
              >
                升级
              </TabsTrigger>
              <TabsTrigger
                value="backup"
                className="rounded-[10px] px-2 py-1 text-xs font-normal text-zinc-900 data-[state=active]:bg-white"
              >
                备份
              </TabsTrigger>
              <TabsTrigger
                value="storage"
                className="rounded-[10px] px-2 py-1 text-xs font-normal text-zinc-900 data-[state=active]:bg-white"
              >
                存储
              </TabsTrigger>
              <TabsTrigger
                value="control"
                className="rounded-[10px] px-2 py-1 text-xs font-normal text-zinc-900 data-[state=active]:bg-white"
              >
                控制
              </TabsTrigger>
              <TabsTrigger
                value="notify"
                className="rounded-[10px] px-2 py-1 text-xs font-normal text-zinc-900 data-[state=active]:bg-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  通知
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-[10px] bg-orange-600 px-1 text-[10px] font-semibold leading-none text-white">
                    1
                  </span>
                </span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="upgrade" className="mt-0 min-h-0 flex-1 overflow-auto focus-visible:outline-none">
            <div className="overflow-x-auto rounded-[10px] border border-zinc-200 p-2.5">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="sticky top-0 z-10 w-10 bg-zinc-50 px-2 py-2" aria-label="选择" />
                    <th className="sticky top-0 z-10 w-14 bg-zinc-50 px-2 py-2 text-base font-medium leading-6 text-zinc-900">
                      状态
                    </th>
                    <th className="sticky top-0 z-10 min-w-[120px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                      应用名称
                    </th>
                    <th className="sticky top-0 z-10 min-w-[100px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                      当前版本
                    </th>
                    <th className="sticky top-0 z-10 min-w-[140px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                      版本更新
                    </th>
                    <th className="sticky top-0 z-10 min-w-[100px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                      版本渠道
                    </th>
                    <th className="sticky top-0 z-10 w-[100px] bg-zinc-50 px-4 py-3 text-base font-medium leading-6 text-zinc-900">
                      自动更新
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {PRODUCT_ROWS.map(row => (
                    <tr key={row.id} className="bg-white hover:bg-zinc-50">
                      <td className="h-[38px] px-2 py-2 align-middle">
                        <Checkbox aria-label={`选择 ${row.name}`} />
                      </td>
                      <td className="h-[38px] px-2 py-2 text-center align-middle">
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-lime-400" title="运行中" />
                      </td>
                      <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                        {row.name}
                      </td>
                      <td className="h-[38px] px-4 py-3 align-middle">
                        <UpdateCellView cell={row.currentVersion} />
                      </td>
                      <td className="h-[38px] px-4 py-3 align-middle">
                        <UpdateCellView cell={row.versionUpdate} />
                      </td>
                      <td className="h-[38px] px-4 py-3 align-middle text-sm font-normal leading-5 text-zinc-500">
                        {row.channel}
                      </td>
                      <td className="h-[38px] px-4 py-3 align-middle">
                        <Switch
                          checked={auto[row.id]}
                          onCheckedChange={v => setAuto(s => ({ ...s, [row.id]: v }))}
                          className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-zinc-200"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="backup" className="mt-0 flex-1 text-sm text-zinc-500 focus-visible:outline-none">
            备份设置（占位）
          </TabsContent>
          <TabsContent value="storage" className="mt-0 flex-1 text-sm text-zinc-500 focus-visible:outline-none">
            存储设置（占位）
          </TabsContent>
          <TabsContent value="control" className="mt-0 flex-1 text-sm text-zinc-500 focus-visible:outline-none">
            控制设置（占位）
          </TabsContent>
          <TabsContent value="notify" className="mt-0 flex-1 text-sm text-zinc-500 focus-visible:outline-none">
            通知设置（占位）
          </TabsContent>
        </Tabs>
        ) : mainView === 'unified-identity' ? (
          <SettingsUnifiedIdentityPage />
        ) : (
          <SettingsAgentDocPanel variant={mainView === 'agent-yunpan' ? 'yunpan' : 'file-index'} />
        )}
      </div>
    </div>
  )
}
