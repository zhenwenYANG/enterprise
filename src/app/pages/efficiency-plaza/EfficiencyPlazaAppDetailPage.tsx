import { Link, useNavigate, useParams } from 'react-router'
import {
  AppWindow,
  ChevronRight,
  ArrowLeft,
  LayoutTemplate,
  MessageSquare,
  Settings,
  Users,
} from 'lucide-react'
import { cn } from '@/app/components/ui/utils'
import { getEfficiencyPlazaAppById } from './efficiencyPlazaMock'

const iconBtn =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20'

/**
 * 提效广场 · 应用维护（Figma 2511:21474）
 * 左：窄工具条；中：应用预览占位；右：智能体对话占位。
 */
export function EfficiencyPlazaAppDetailPage() {
  const { appId } = useParams<{ appId: string }>()
  const navigate = useNavigate()
  const app = appId ? getEfficiencyPlazaAppById(appId) : undefined

  if (!app) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] flex-col items-center justify-center gap-3 bg-white p-4">
        <p className="text-sm text-zinc-500">未找到该应用</p>
        <Link
          to="/efficiency-plaza"
          className="text-sm text-zinc-900 underline underline-offset-2 hover:text-zinc-700"
        >
          返回提效广场
        </Link>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 w-full flex-col bg-zinc-50">
      {/* 顶栏：返回 + 面包屑（对齐 Figma navi） */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-2.5">
        <button
          type="button"
          className={iconBtn}
          aria-label="返回"
          title="返回"
          onClick={() => {
            void navigate('/efficiency-plaza')
          }}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-xs leading-4 text-zinc-500">Rethinking Minor Works</p>
          <div className="flex min-w-0 items-center gap-1 text-sm leading-5">
            <span className="shrink-0 text-zinc-500">智能体门户</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden />
            <span className="truncate font-normal text-zinc-900">{app.appSlug}</span>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* 左侧 icon 栏：Figma menu，p-[10px]、w 约 60 */}
        <aside
          className="flex w-[60px] shrink-0 flex-col justify-between border-r border-zinc-100 bg-white p-2.5"
          aria-label="应用维护工具"
        >
          <div className="flex flex-col items-center gap-5">
            <div className="h-px w-5 bg-zinc-200" aria-hidden />
            <button type="button" className={cn(iconBtn, 'text-zinc-500')} title="布局" aria-label="布局">
              <LayoutTemplate className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col items-center gap-2.5">
            <button type="button" className={iconBtn} title="应用窗口" aria-label="应用窗口">
              <AppWindow className="h-4 w-4" />
            </button>
            <button type="button" className={iconBtn} title="成员" aria-label="成员">
              <Users className="h-4 w-4" />
            </button>
            <button type="button" className={iconBtn} title="设置" aria-label="设置">
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </aside>

        {/* 中间：大图 / 预览占位（Figma image 60） */}
        <div className="flex min-h-0 min-w-0 flex-1 items-stretch justify-stretch bg-zinc-100 p-2.5">
          <div className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-zinc-200 bg-zinc-50">
            <p className="text-sm font-medium text-zinc-700">应用预览区域</p>
            <p className="mt-1 max-w-md px-4 text-center text-xs leading-4 text-zinc-500">
              中间为应用界面截图或嵌入预览（占位）
            </p>
            <p className="mt-2 font-mono text-xs text-zinc-400">{app.appId}</p>
          </div>
        </div>

        {/* 右侧：智能体对话占位（Figma image 61，约 403px） */}
        <aside
          className="flex w-full max-w-[403px] shrink-0 flex-col border-l border-zinc-200 bg-white"
          aria-label="智能体对话"
        >
          <div className="border-b border-zinc-200 px-4 py-3">
            <p className="text-sm font-medium text-zinc-900">智能体对话</p>
            <p className="mt-0.5 text-xs leading-4 text-zinc-500">对话流占位，后续接入</p>
          </div>
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 overflow-y-auto px-4 py-8">
            <MessageSquare className="h-10 w-10 text-zinc-300" strokeWidth={1.25} aria-hidden />
            <p className="text-sm text-zinc-500">智能体对话区（占位）</p>
          </div>
          <div className="border-t border-zinc-200 p-3">
            <div
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs leading-4 text-zinc-400"
              aria-hidden
            >
              输入消息…
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
