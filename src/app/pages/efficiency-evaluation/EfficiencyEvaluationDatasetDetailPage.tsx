import { useMemo } from 'react'
import { useParams } from 'react-router'
import { MOCK_ROWS } from './efficiencyEvaluationMock'
import { EvaluationDatasetDetailLeftSidebar } from './EvaluationDatasetDetailLeftSidebar'
import { EvaluationDatasetDetailTableSection } from './EvaluationDatasetDetailTableSection'
import { EvaluationDatasetDetailRightPanel } from './EvaluationDatasetDetailRightPanel'

export function EfficiencyEvaluationDatasetDetailPage() {
  const { datasetId } = useParams<{ datasetId: string }>()
  const decodedId = datasetId ? decodeURIComponent(datasetId) : ''

  const row = useMemo(() => MOCK_ROWS.find(r => r.id === decodedId), [decodedId])

  const datasetSlug = useMemo(() => {
    if (!decodedId) return 'eval_dset_20261501'
    const n = decodedId.replace(/^DS-/, '')
    return `eval_dset_${n}`
  }, [decodedId])

  const title = row?.name ?? '自定义名称'
  const desc = row?.desc ?? '自定义描述'

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-row bg-white">
      <EvaluationDatasetDetailLeftSidebar datasetSlug={datasetSlug} datasetTitle={title} datasetDesc={desc} />
      <EvaluationDatasetDetailTableSection />
      <EvaluationDatasetDetailRightPanel />
    </div>
  )
}
