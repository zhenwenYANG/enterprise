import { useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import {
  Brain,
  Database,
  LayoutDashboard,
  Building2,
  Users,
  Target,
  Shield,
  Route,
  CircuitBoard,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  LogOut,
  Network,
  Server,
  Sparkles,
  FolderOpen,
} from 'lucide-react'
import { cn } from '@/app/components/ui/utils'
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
 * - 第 3 组 4：租户、用户、服务、模型（快捷）
 * - 第 4 组 2：网络、数据（快捷）
 */
const PRIMARY_NAV = [
  { path: '/', icon: LayoutDashboard, label: '仪表盘' },
  { path: '/efficiency-evaluation', icon: Target, label: '效率评估' },
  { path: '/permission-groups', icon: Shield, label: '权限分组' },
  { path: '/terminal-routing', icon: Route, label: '终端路由' },
  { path: '/model-gateway', icon: CircuitBoard, label: '模型网关' },
  { path: '/efficiency-plaza', icon: Sparkles, label: '提效广场' },
  { path: '/cloud-drive', icon: FolderOpen, label: '企业云盘' },
] as const

const SECONDARY_NAV = [
  { path: '/tenants', icon: Building2, label: '租户' },
  { path: '/users', icon: Users, label: '用户' },
] as const

const ALL_NAV_FOR_HEADER = [...PRIMARY_NAV, ...SECONDARY_NAV] as const

function SidebarIconSeparator() {
  return <div className="mx-auto h-px w-5 bg-zinc-200" aria-hidden />
}

const SIDEBAR_QUICK_ICONS = [
  { icon: Server, label: '服务' },
  { icon: Brain, label: '模型' },
  { icon: Network, label: '网络' },
  { icon: Database, label: '数据' },
] as const

function MainLayoutSidebarNavIcons({ collapsed }: { collapsed: boolean }) {
  const location = useLocation()
  const iconBtn =
    'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20'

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
        const Icon = item.icon
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={navLinkClass(isActive)}
            title={item.label}
          >
            <Icon className={cn('h-4 w-4 shrink-0', isActive && 'text-white')} />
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
        const Icon = item.icon
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={navLinkClass(isActive)}
            title={item.label}
          >
            <Icon className={cn('h-4 w-4 shrink-0', isActive && 'text-white')} />
            {!collapsed && <span className="text-sm whitespace-nowrap">{item.label}</span>}
          </NavLink>
        )
      })}

      <SidebarIconSeparator />

      {SECONDARY_NAV.map(item => {
        const isActive =
          location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
        const Icon = item.icon
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={navLinkClass(isActive)}
            title={item.label}
          >
            <Icon className={cn('h-4 w-4 shrink-0', isActive && 'text-white')} />
            {!collapsed && <span className="text-sm whitespace-nowrap">{item.label}</span>}
          </NavLink>
        )
      })}

      {SIDEBAR_QUICK_ICONS.slice(0, 2).map(({ icon: Icon, label }) => (
        <button key={label} type="button" className={iconBtn} title={label}>
          <Icon className="h-4 w-4" />
        </button>
      ))}

      <SidebarIconSeparator />

      {SIDEBAR_QUICK_ICONS.slice(2, 4).map(({ icon: Icon, label }) => (
        <button key={label} type="button" className={iconBtn} title={label}>
          <Icon className="h-4 w-4" />
        </button>
      ))}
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
