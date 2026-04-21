import { useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { Input } from '@/app/components/ui/input'
import { cn } from '@/app/components/ui/utils'

import iconSearch from '@/assets/images/tool-registration/filter/icon-search.svg'
import iconDataset from '@/assets/images/tool-registration/filter/icon-dataset.svg'
import iconSemanticView from '@/assets/images/tool-registration/filter/icon-semantic-view.svg'
import iconBiReport from '@/assets/images/tool-registration/filter/icon-bi-report.svg'
import iconApi from '@/assets/images/tool-registration/filter/icon-api.svg'
import iconQueryHistory from '@/assets/images/tool-registration/filter/icon-query-history.svg'
import iconIndexing from '@/assets/images/tool-registration/filter/icon-indexing.svg'
import iconSkills from '@/assets/images/tool-registration/filter/icon-skills.svg'
import iconCli from '@/assets/images/tool-registration/filter/icon-cli.svg'
import iconHooks from '@/assets/images/tool-registration/filter/icon-hooks.svg'
import iconMcp from '@/assets/images/tool-registration/filter/icon-mcp.svg'
import iconSandbox from '@/assets/images/tool-registration/filter/icon-sandbox.svg'

export const DATA_LAYER_KEYS = ['dataset', 'semanticView', 'biReport', 'apiIntegration', 'queryHistory'] as const
export const PRE_KEYS = ['indexing'] as const
export const RUNTIME_KEYS = ['plugs', 'skills', 'cli', 'hooks', 'mcp', 'sandbox'] as const

export type DataLayerKey = (typeof DATA_LAYER_KEYS)[number]
export type PreKey = (typeof PRE_KEYS)[number]
export type RuntimeKey = (typeof RUNTIME_KEYS)[number]

/** 侧栏全局单选：数据层 / 预处理 / 运行期 互斥，驱动主区视图 */
export type SidebarNav =
  | { group: 'dataLayer'; key: DataLayerKey }
  | { group: 'pre'; key: PreKey }
  | { group: 'runtime'; key: RuntimeKey }

type Props = {
  nav: SidebarNav
  setNav: Dispatch<SetStateAction<SidebarNav>>
}

function FilterIcon({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      className="block size-4 shrink-0 object-contain"
      width={16}
      height={16}
      draggable={false}
      decoding="async"
    />
  )
}

function FilterRow({
  icon,
  label,
  selected,
  selectedEmphasis,
  onClick,
}: {
  icon: ReactNode
  label: ReactNode
  selected: boolean
  /** 当前选中项：浅灰底（运行期单选） */
  selectedEmphasis?: boolean
  onClick: () => void
}) {
  const showEmphasisBg = selectedEmphasis === true && selected
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-[5px] p-1 text-left text-sm font-normal leading-5 text-zinc-900 transition-colors',
        showEmphasisBg && 'bg-zinc-200',
        !showEmphasisBg && 'hover:bg-zinc-50',
      )}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  )
}

function SectionBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[5px] border-b border-zinc-200 px-3 py-2">
      <p className="text-xs font-normal leading-4 text-[#a3a3a3]">{title}</p>
      {children}
    </div>
  )
}

export function ToolRegistrationFilterSidebar({ nav, setNav }: Props) {
  const [settingQuery, setSettingQuery] = useState('')

  return (
    <aside className="flex w-[280px] shrink-0 flex-col border-r border-zinc-200 bg-white p-2.5">
      <div className="flex h-9 w-full items-center px-1 py-0.5">
        <div className="flex h-9 min-h-9 w-full flex-1 items-center gap-2 rounded-lg bg-zinc-50 pl-3 pr-2 py-2">
          <div className="flex size-5 shrink-0 items-center justify-center p-0.5">
            <FilterIcon src={iconSearch} alt="" />
          </div>
          <Input
            value={settingQuery}
            onChange={e => setSettingQuery(e.target.value)}
            placeholder="搜索设置"
            className="h-7 min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-zinc-500 shadow-none placeholder:text-zinc-500 focus-visible:ring-0"
          />
        </div>
      </div>

      <div className="mt-2.5 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
        <SectionBlock title="数据层">
          <FilterRow
            icon={<FilterIcon src={iconDataset} alt="" />}
            label="数据（Dataset）"
            selected={nav.group === 'dataLayer' && nav.key === 'dataset'}
            selectedEmphasis
            onClick={() => setNav({ group: 'dataLayer', key: 'dataset' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconSemanticView} alt="" />}
            label="视图（Semantic View）"
            selected={nav.group === 'dataLayer' && nav.key === 'semanticView'}
            selectedEmphasis
            onClick={() => setNav({ group: 'dataLayer', key: 'semanticView' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconBiReport} alt="" />}
            label="报表（BI Report）"
            selected={nav.group === 'dataLayer' && nav.key === 'biReport'}
            selectedEmphasis
            onClick={() => setNav({ group: 'dataLayer', key: 'biReport' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconApi} alt="" />}
            label="API & Integration"
            selected={nav.group === 'dataLayer' && nav.key === 'apiIntegration'}
            selectedEmphasis
            onClick={() => setNav({ group: 'dataLayer', key: 'apiIntegration' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconQueryHistory} alt="" />}
            label="请求（Query History）"
            selected={nav.group === 'dataLayer' && nav.key === 'queryHistory'}
            selectedEmphasis
            onClick={() => setNav({ group: 'dataLayer', key: 'queryHistory' })}
          />
        </SectionBlock>

        <SectionBlock title="预处理">
          <FilterRow
            icon={<FilterIcon src={iconIndexing} alt="" />}
            label="索引（Indexing）"
            selected={nav.group === 'pre' && nav.key === 'indexing'}
            selectedEmphasis
            onClick={() => setNav({ group: 'pre', key: 'indexing' })}
          />
        </SectionBlock>

        <SectionBlock title="运行期">
          <FilterRow
            icon={<FilterIcon src={iconIndexing} alt="" />}
            label="插件（Plugs）"
            selected={nav.group === 'runtime' && nav.key === 'plugs'}
            selectedEmphasis
            onClick={() => setNav({ group: 'runtime', key: 'plugs' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconSkills} alt="" />}
            label="技能（Skills）"
            selected={nav.group === 'runtime' && nav.key === 'skills'}
            selectedEmphasis
            onClick={() => setNav({ group: 'runtime', key: 'skills' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconCli} alt="" />}
            label="命令（CLI）"
            selected={nav.group === 'runtime' && nav.key === 'cli'}
            selectedEmphasis
            onClick={() => setNav({ group: 'runtime', key: 'cli' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconHooks} alt="" />}
            label="触发（Hooks）"
            selected={nav.group === 'runtime' && nav.key === 'hooks'}
            selectedEmphasis
            onClick={() => setNav({ group: 'runtime', key: 'hooks' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconMcp} alt="" />}
            label="MCP"
            selected={nav.group === 'runtime' && nav.key === 'mcp'}
            selectedEmphasis
            onClick={() => setNav({ group: 'runtime', key: 'mcp' })}
          />
          <FilterRow
            icon={<FilterIcon src={iconSandbox} alt="" />}
            label="沙盒（Sandbox）"
            selected={nav.group === 'runtime' && nav.key === 'sandbox'}
            selectedEmphasis
            onClick={() => setNav({ group: 'runtime', key: 'sandbox' })}
          />
        </SectionBlock>
      </div>
    </aside>
  )
}
