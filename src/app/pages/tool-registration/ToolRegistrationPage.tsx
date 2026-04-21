import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  type RuntimeKey,
  type SidebarNav,
  ToolRegistrationFilterSidebar,
} from '@/app/pages/tool-registration/ToolRegistrationFilterSidebar'
import { ToolRegistrationDatasetView } from '@/app/pages/tool-registration/ToolRegistrationDatasetView'
import { ToolRegistrationBiReportView } from '@/app/pages/tool-registration/ToolRegistrationBiReportView'
import { ToolRegistrationSemanticView } from '@/app/pages/tool-registration/ToolRegistrationSemanticView'
import { ToolRegistrationSkillsPanel } from '@/app/pages/tool-registration/ToolRegistrationSkillsPanel'
import {
  buildSystemPluginRows,
  buildToolRows,
  initialEnabledMap,
  type ToolRegistrationTab,
} from '@/app/pages/tool-registration/toolRegistrationMock'

export function ToolRegistrationPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState<ToolRegistrationTab>('enterprise')
  const [branch, setBranch] = useState('main')
  const [search, setSearch] = useState('')
  const [selection, setSelection] = useState<Set<string>>(() => new Set())
  const [nav, setNav] = useState<SidebarNav>(() =>
    searchParams.get('view') === 'dataset' ? { group: 'dataLayer', key: 'dataset' } : { group: 'runtime', key: 'skills' },
  )

  useEffect(() => {
    if (searchParams.get('view') === 'dataset') {
      setNav({ group: 'dataLayer', key: 'dataset' })
      setSearchParams(
        p => {
          p.delete('view')
          return p
        },
        { replace: true },
      )
    }
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (searchParams.get('layer') === 'biReport') {
      setNav({ group: 'dataLayer', key: 'biReport' })
      setSearchParams(
        p => {
          p.delete('layer')
          return p
        },
        { replace: true },
      )
    }
  }, [searchParams, setSearchParams])

  const activeRuntime: RuntimeKey = nav.group === 'runtime' ? nav.key : 'skills'

  const enterpriseRows = useMemo(() => buildToolRows('enterprise'), [])
  const systemRows = useMemo(() => buildToolRows('system'), [])
  const pluginRows = useMemo(() => buildSystemPluginRows(), [])

  const baseRows = useMemo(() => {
    if (tab === 'enterprise') return enterpriseRows
    if (tab === 'external') return []
    if (activeRuntime === 'plugs') return pluginRows
    if (activeRuntime === 'skills') return systemRows
    return []
  }, [tab, activeRuntime, enterpriseRows, systemRows, pluginRows])

  const idleMessage =
    tab === 'system' && nav.group === 'runtime' && activeRuntime !== 'skills' && activeRuntime !== 'plugs'
      ? '该运行期配置将在后续版本中提供。'
      : null

  const showSemanticView = nav.group === 'dataLayer' && nav.key === 'semanticView'
  const showBiReport = nav.group === 'dataLayer' && nav.key === 'biReport'

  const sidebarPlaceholder =
    nav.group === 'dataLayer' &&
      nav.key !== 'dataset' &&
      nav.key !== 'semanticView' &&
      nav.key !== 'biReport'
      ? '该数据层配置将在后续版本中提供。'
      : nav.group === 'pre'
        ? '预处理配置将在后续版本中提供。'
        : null

  const [enabledById, setEnabledById] = useState<Record<string, boolean>>(() => ({
    ...initialEnabledMap(enterpriseRows),
    ...initialEnabledMap(systemRows),
    ...initialEnabledMap(pluginRows),
  }))

  useEffect(() => {
    setSelection(new Set())
  }, [tab, activeRuntime])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return baseRows
    return baseRows.filter(r => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q))
  }, [baseRows, search])

  const searchPlaceholder =
    tab === 'system' && activeRuntime === 'plugs' ? '搜索插件' : '搜索技能'

  const commitSummaryText =
    tab === 'system' && activeRuntime === 'plugs'
      ? 'Synchronized plugin definitions from .integrity/plugs'
      : 'Added recommendation to grill-me skill'

  const onEnabledChange = (rowId: string, value: boolean) => {
    setEnabledById(s => ({ ...s, [rowId]: value }))
  }

  const showDataset = nav.group === 'dataLayer' && nav.key === 'dataset'

  return (
    <div className="flex h-full min-h-0 bg-white">
      <ToolRegistrationFilterSidebar nav={nav} setNav={setNav} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pt-[3px]">
        {showDataset ? (
          <ToolRegistrationDatasetView />
        ) : showSemanticView ? (
          <ToolRegistrationSemanticView />
        ) : showBiReport ? (
          <ToolRegistrationBiReportView />
        ) : sidebarPlaceholder ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
            <p className="text-sm text-zinc-500">{sidebarPlaceholder}</p>
          </div>
        ) : (
          <ToolRegistrationSkillsPanel
            tab={tab}
            onTabChange={setTab}
            branch={branch}
            onBranchChange={setBranch}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder={searchPlaceholder}
            commitSummaryText={commitSummaryText}
            idleMessage={idleMessage}
            filteredRows={filteredRows}
            selection={selection}
            onSelectionChange={setSelection}
            enabledById={enabledById}
            onEnabledChange={onEnabledChange}
          />
        )}
      </div>
    </div>
  )
}
