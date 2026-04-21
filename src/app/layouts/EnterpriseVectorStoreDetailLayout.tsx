import { Outlet, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { MainLayoutHeader } from '@/app/layouts/MainLayout'
import { cn } from '@/app/components/ui/utils'
import iconMenuBottom from '@/assets/images/enterprise-vector-store/menu-icon-bottom.svg'
import iconMenuFinder from '@/assets/images/enterprise-vector-store/menu-icon-finder-frame.svg'
import iconMenuSplinePointer from '@/assets/images/enterprise-vector-store/menu-icon-spline-pointer.svg'

const iconBtnBase =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20'

const iconImg = 'h-4 w-4 pointer-events-none object-contain'

/**
 * 企业向量库 · 文件详情壳层（Figma 2519:31167「menu」）
 * 顶栏 favicon；左侧 60px：`justify-between`，上组 2 图标 `gap-[20px]`，底 1 图标——图标资源与稿一致。
 */
export function EnterpriseVectorStoreDetailLayout() {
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
          className="flex w-[60px] shrink-0 flex-col justify-between border-r border-zinc-200 bg-[#f5f5f5] p-2.5"
          aria-label="向量库文件详情快捷操作"
        >
          <div className="flex flex-col items-center gap-5">
            <button
              type="button"
              className={cn(iconBtnBase, 'text-zinc-600 hover:bg-white/80 hover:text-zinc-900')}
              title="路径 / 节点（稿图 spline-pointer）"
              onClick={() => toast.message('路径工具', { description: '将对接画布与节点选择。' })}
            >
              <img src={iconMenuSplinePointer} alt="" className={iconImg} decoding="async" />
            </button>
            <button
              type="button"
              className={cn(
                iconBtnBase,
                'bg-zinc-900 text-white hover:bg-zinc-800 [&_img]:brightness-0 [&_img]:invert',
              )}
              title="文件详情 / Finder（当前）"
              aria-current="page"
            >
              <img src={iconMenuFinder} alt="" className={iconImg} decoding="async" />
            </button>
          </div>
          <div className="flex flex-col items-center">
            <button
              type="button"
              className={cn(iconBtnBase, 'text-zinc-600 hover:bg-white/80 hover:text-zinc-900')}
              title="返回企业向量库列表"
              onClick={() => {
                void navigate('/enterprise-vector-store')
              }}
            >
              <img src={iconMenuBottom} alt="" className={iconImg} decoding="async" />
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
