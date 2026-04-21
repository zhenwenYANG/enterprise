import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import {
  type SidebarNav,
  ToolRegistrationFilterSidebar,
} from '@/app/pages/tool-registration/ToolRegistrationFilterSidebar'
import { ToolRegistrationDatasetListColumn } from '@/app/pages/tool-registration/ToolRegistrationDatasetListColumn'
import { ToolRegistrationSemanticDeployView } from '@/app/pages/tool-registration/ToolRegistrationSemanticDeployView'
import { DATASET_LIST } from '@/app/pages/tool-registration/toolRegistrationDatasetMock'

/**
 * Figma 2703:46925 — 数据页「更新部署」点击「生成」后的语义模型生成流程
 */
export function ToolRegistrationDatasetDeployPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const datasetIdFromUrl = searchParams.get('datasetId') ?? DATASET_LIST[0]?.id ?? ''

  const [nav, setNav] = useState<SidebarNav>({ group: 'dataLayer', key: 'dataset' })
  const [selectedId, setSelectedId] = useState(
    () => DATASET_LIST.some(d => d.id === datasetIdFromUrl) ? datasetIdFromUrl : DATASET_LIST[0]?.id ?? '',
  )

  useEffect(() => {
    if (datasetIdFromUrl && DATASET_LIST.some(d => d.id === datasetIdFromUrl)) {
      setSelectedId(datasetIdFromUrl)
    }
  }, [datasetIdFromUrl])

  const selectedDataset = useMemo(
    () => DATASET_LIST.find(d => d.id === selectedId) ?? DATASET_LIST[0],
    [selectedId],
  )

  const onBack = () => {
    navigate('/tool-registration?view=dataset')
  }

  if (!selectedDataset) {
    return null
  }

  return (
    <div className="flex h-full min-h-0 bg-white">
      <ToolRegistrationFilterSidebar nav={nav} setNav={setNav} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pt-[3px]">
        <div className="flex h-full min-h-0 min-w-0 flex-1">
          <ToolRegistrationDatasetListColumn selectedId={selectedId} onSelectedIdChange={setSelectedId} />
          <ToolRegistrationSemanticDeployView
            datasetId={selectedDataset.id}
            datasetName={selectedDataset.name}
            onBack={onBack}
          />
        </div>
      </div>
    </div>
  )
}
