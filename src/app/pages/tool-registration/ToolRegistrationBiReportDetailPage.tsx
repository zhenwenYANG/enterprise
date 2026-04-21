import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ToolRegistrationBiReportChatPanel } from '@/app/pages/tool-registration/ToolRegistrationBiReportChatPanel'
import { ToolRegistrationBiReportDetailView } from '@/app/pages/tool-registration/ToolRegistrationBiReportDetailView'
import { getBiReportById } from '@/app/pages/tool-registration/toolRegistrationBiReportMock'

/**
 * Figma 2718:56394 — 报表详情（仅主框架外全屏替换：中间主区 + 右侧智能体，与语义视图右侧宽度一致 380px）
 */
export function ToolRegistrationBiReportDetailPage() {
  const navigate = useNavigate()
  const { reportId = '' } = useParams()

  const decodedId = useMemo(() => decodeURIComponent(reportId), [reportId])
  const report = useMemo(() => getBiReportById(decodedId), [decodedId])

  const onBack = () => {
    navigate('/tool-registration?layer=biReport')
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden bg-white pt-[3px]">
      {report ? (
        <div className="flex min-h-0 min-w-0 flex-1">
          <ToolRegistrationBiReportDetailView report={report} onBack={onBack} />
          <ToolRegistrationBiReportChatPanel />
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-start gap-3 px-6 py-8">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            ← 返回报表列表
          </button>
          <p className="text-sm text-zinc-500">未找到报表：{decodedId}</p>
        </div>
      )}
    </div>
  )
}
