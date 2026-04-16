import { Outlet, useNavigate } from 'react-router'
import { LayoutGrid, Rocket } from 'lucide-react'
import { MainLayoutHeader } from '@/app/layouts/MainLayout'
import { cn } from '@/app/components/ui/utils'

const iconBtnBase =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20'

/**
 * 数集详情壳层：仅本页顶栏前加 favicon；左侧为主框架侧栏的「替换」窄栏（火箭返回 + 数集视图）。
 */
export function EvaluationDatasetDetailLayout() {
  const navigate = useNavigate()

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white">
      <MainLayoutHeader
        leading={
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 object-contain"
            decoding="async"
          />
        }
      />
      <div className="flex min-h-0 flex-1">
        <aside
          className="flex w-[60px] shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 p-2.5"
          aria-label="数集详情快捷操作"
        >
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              className={cn(iconBtnBase, 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900')}
              title="返回效率评估列表"
              onClick={() => {
                void navigate('/efficiency-evaluation')
              }}
            >
              <Rocket className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className={cn(iconBtnBase, 'bg-zinc-900 text-white hover:bg-zinc-800 hover:text-white')}
              title="数集详情（当前）"
              aria-current="page"
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </aside>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
