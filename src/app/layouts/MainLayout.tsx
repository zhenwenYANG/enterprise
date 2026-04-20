import { useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Settings, PanelLeftClose, PanelLeftOpen, User, LogOut } from 'lucide-react'
import { cn } from '@/app/components/ui/utils'
import { SidebarFigmaNavIcon, type SidebarFigmaSlot } from '@/app/layouts/sidebarFigmaIcons'
import { APP_VERSION } from '@/app/config/version'
import { useAuth } from '@/app/contexts/AuthContext'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu'

/**
 * 主导航共 7 项（与路由一致）。侧栏按 Figma：**3 | 4 | 4 | 2** 共 13 格 + 分隔线
 * - 第 1 组 3：仪表盘、效率评估、权限分组
 * - 第 2 组 4：终端路由、模型网关、提效广场、企业云盘
 * - 第 3 组 4：智能体构建、工具注册、企业向量库、记忆管理
 * - 第 4 组：音频设备、声纹音色（第 13 格组合图标）
 */
const PRIMARY_NAV: readonly { path: string; label: string; slot: SidebarFigmaSlot }[] = [
  { path: '/', label: '仪表盘', slot: 1 },
  { path: '/efficiency-evaluation', label: '效率评估', slot: 2 },
  { path: '/permission-groups', label: '权限分组', slot: 3 },
  { path: '/terminal-routing', label: '终端路由', slot: 4 },
  { path: '/model-gateway', label: '模型网关', slot: 5 },
  { path: '/efficiency-plaza', label: '提效广场', slot: 6 },
  { path: '/cloud-drive', label: '企业云盘', slot: 7 },
] as const

const SECONDARY_NAV: readonly { path: string; label: string; slot: SidebarFigmaSlot }[] = [
  { path: '/agent-builder', label: '智能体构建', slot: 8 },
  { path: '/tool-registration', label: '工具注册', slot: 9 },
] as const

const ALL_NAV_FOR_HEADER = [...PRIMARY_NAV, ...SECONDARY_NAV] as const

function SidebarIconSeparator() {
  return <div className="mx-auto h-px w-5 bg-zinc-200" aria-hidden />
}

function MainLayoutSidebarNavIcons({ collapsed }: { collapsed: boolean }) {
  const location = useLocation()
  const enterpriseVectorActive =
    location.pathname === '/enterprise-vector-store' ||
    location.pathname.startsWith('/enterprise-vector-store/')
  const memoryManagementActive =
    location.pathname === '/memory-management' || location.pathname.startsWith('/memory-management/')
  const deviceManagementActive =
    location.pathname === '/device-management' ||
    location.pathname.startsWith('/device-management/')
  const voiceIdentityActive =
    location.pathname === '/voice-identity' || location.pathname.startsWith('/voice-identity/')

  const navLinkClass = (isActive: boolean) =>
    cn(
      'transition-all duration-200',
      collapsed
        ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg'
        : 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5',
      isActive
        ? 'bg-zinc-900 font-medium text-white shadow-sm'
        : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
    )

  return (
    <nav
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto border-b border-zinc-200/80 px-3 py-3',
        collapsed ? 'items-center' : 'items-stretch',
      )}
    >
      {PRIMARY_NAV.slice(0, 3).map(item => {
        const isActive =
          item.path === '/'
            ? location.pathname === '/'
            : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={navLinkClass(isActive)}
            title={item.label}
          >
            <SidebarFigmaNavIcon slot={item.slot} active={isActive} />
            {!collapsed && <span className="text-sm whitespace-nowrap">{item.label}</span>}
          </NavLink>
        )
      })}

      <SidebarIconSeparator />

      {PRIMARY_NAV.slice(3, 7).map(item => {
        const isActive =
          item.path === '/'
            ? location.pathname === '/'
            : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={navLinkClass(isActive)}
            title={item.label}
          >
            <SidebarFigmaNavIcon slot={item.slot} active={isActive} />
            {!collapsed && <span className="text-sm whitespace-nowrap">{item.label}</span>}
          </NavLink>
        )
      })}

      <SidebarIconSeparator />

      {SECONDARY_NAV.map(item => {
        const isActive =
          location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={navLinkClass(isActive)}
            title={item.label}
          >
            <SidebarFigmaNavIcon slot={item.slot} active={isActive} />
            {!collapsed && <span className="text-sm whitespace-nowrap">{item.label}</span>}
          </NavLink>
        )
      })}

      <NavLink
        to="/enterprise-vector-store"
        className={navLinkClass(enterpriseVectorActive)}
        title="企业向量库"
      >
        <SidebarFigmaNavIcon slot={10} active={enterpriseVectorActive} />
        {!collapsed && <span className="text-sm whitespace-nowrap">企业向量库</span>}
      </NavLink>
      <NavLink
        to="/memory-management"
        className={navLinkClass(memoryManagementActive)}
        title="记忆管理"
      >
        <SidebarFigmaNavIcon slot={11} active={memoryManagementActive} />
        {!collapsed && <span className="text-sm whitespace-nowrap">记忆管理</span>}
      </NavLink>

      <SidebarIconSeparator />

      <NavLink
        to="/device-management"
        className={navLinkClass(deviceManagementActive)}
        title="音频设备"
      >
        <SidebarFigmaNavIcon slot={12} active={deviceManagementActive} />
        {!collapsed && <span className="text-sm whitespace-nowrap">音频设备</span>}
      </NavLink>

      <NavLink
        to="/voice-identity"
        className={navLinkClass(voiceIdentityActive)}
        title="声纹音色"
      >
        <SidebarFigmaNavIcon slot={13} active={voiceIdentityActive} />
        {!collapsed && <span className="text-sm whitespace-nowrap">声纹音色</span>}
      </NavLink>
    </nav>
  )
}

function MainLayoutSidebar({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean
  setCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void
}) {
  const location = useLocation()

  return (
    <div
      className="flex flex-col bg-white border-r border-zinc-200/80 transition-all duration-300 flex-shrink-0"
      style={{ width: collapsed ? 60 : 240 }}
    >
      <div className="h-14 flex items-center px-4 gap-3 border-b border-zinc-200/80 flex-shrink-0">
        <img
          src={`${import.meta.env.BASE_URL}favicon.svg`}
          alt=""
          width={32}
          height={32}
          className="w-8 h-8 flex-shrink-0 object-contain"
          decoding="async"
        />
        {!collapsed && (
          <div className="overflow-hidden whitespace-nowrap min-w-0">
            <div className="text-zinc-900 text-sm font-semibold tracking-tight">企业智能体</div>
            <div className="text-zinc-500 text-[10px] uppercase tracking-wider mt-0.5">Admin</div>
          </div>
        )}
      </div>

      <MainLayoutSidebarNavIcons collapsed={collapsed} />

      <div className="p-3 border-t border-zinc-200/80 space-y-1">
        <NavLink
          to="/settings"
          className={`
            flex items-center ${collapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-lg transition-all duration-200
            ${
              location.pathname === '/settings'
                ? 'bg-zinc-900 text-white font-medium shadow-sm'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
            }
          `}
          title={collapsed ? '系统设置' : undefined}
        >
          <Settings className={`w-4 h-4 flex-shrink-0 ${location.pathname === '/settings' ? 'text-white' : ''}`} />
          {!collapsed && <span className="text-sm whitespace-nowrap">系统设置</span>}
        </NavLink>

        <button
          type="button"
          onClick={() => setCollapsed(v => !v)}
          className={`flex items-center w-full ${collapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-lg text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 transition-all duration-200`}
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          {!collapsed && <span className="text-sm">收起侧栏</span>}
        </button>
      </div>
    </div>
  )
}

export function MainLayoutHeader({ leading }: { leading?: ReactNode } = {}) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, signOut } = useAuth()

  let current = ALL_NAV_FOR_HEADER.find(item =>
    item.path === '/'
      ? location.pathname === '/'
      : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`),
  )?.label
  if (location.pathname === '/settings') {
    current = '系统设置'
  }
  if (location.pathname.startsWith('/efficiency-evaluation/dataset/')) {
    current = '效率评估 · 评估数集'
  }
  if (location.pathname.startsWith('/efficiency-plaza/app/')) {
    current = '提效广场 · 应用维护'
  }
  if (location.pathname === '/tool-registration' || location.pathname.startsWith('/tool-registration/')) {
    current = '工具注册'
  }
  if (
    location.pathname === '/enterprise-vector-store' ||
    location.pathname.startsWith('/enterprise-vector-store/')
  ) {
    current = '企业向量库'
  }
  if (
    location.pathname === '/memory-management' ||
    location.pathname.startsWith('/memory-management/')
  ) {
    current = '记忆管理'
  }
  if (
    location.pathname === '/device-management' ||
    location.pathname.startsWith('/device-management/')
  ) {
    current = '设备管理'
  }
  if (
    location.pathname === '/voice-identity' ||
    location.pathname.startsWith('/voice-identity/')
  ) {
    current = '声纹音色'
  }
  if (!current) {
    current = '管理后台'
  }

  const userName = user?.display_name || user?.username || '用户'

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <header className="h-14 bg-white border-b border-zinc-200 flex items-center flex-shrink-0 z-10">
      <div
        className={cn(
          'h-full flex items-center px-4 min-w-0 border-r border-zinc-200',
          leading ? 'gap-3' : 'gap-2',
        )}
      >
        {leading}
        <div className="flex min-w-0 flex-col gap-0.5 whitespace-nowrap">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-zinc-900">企业智能体 · 管理后台</span>
            <span className="text-xs text-zinc-500">{APP_VERSION}</span>
          </div>
          <span className="text-xs text-zinc-500">{current}</span>
        </div>
      </div>
      <div className="flex-1" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="h-full border-l border-zinc-200 flex items-center gap-2 px-2.5 hover:bg-zinc-50 transition-colors focus:outline-none"
            aria-label="账户菜单"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-100 to-zinc-200 border border-zinc-300/50 flex items-center justify-center text-zinc-600 shrink-0">
              <User className="w-5 h-5" />
            </div>
            <span className="text-sm text-zinc-900 hidden sm:inline" title={userName}>
              {userName}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[10rem]">
          <DropdownMenuItem
            variant="destructive"
            className="cursor-pointer"
            onClick={() => {
              void handleSignOut()
            }}
          >
            <LogOut className="w-4 h-4" />
            退出登录
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}

export function MainLayout() {
  const [collapsed, setCollapsed] = useState(true)

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <MainLayoutSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <MainLayoutHeader />
        <main className="flex-1 overflow-auto bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
