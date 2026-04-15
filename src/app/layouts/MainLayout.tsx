import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import {
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  LogOut,
} from 'lucide-react'
import { APP_VERSION } from '@/app/config/version'
import { useAuth } from '@/app/contexts/AuthContext'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu'

const NAV_ITEMS = [
  { path: '/', icon: LayoutDashboard, label: '概览' },
  { path: '/tenants', icon: Building2, label: '租户' },
  { path: '/users', icon: Users, label: '用户' },
] as const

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

      <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-1">
        {NAV_ITEMS.map(item => {
          const isActive =
            item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`
                flex items-center ${collapsed ? 'justify-center' : 'gap-3 px-3'} py-2.5 rounded-lg transition-all duration-200
                ${
                  isActive
                    ? 'bg-zinc-900 text-white font-medium shadow-sm'
                    : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                }
              `}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : ''}`} />
              {!collapsed && <span className="text-sm whitespace-nowrap">{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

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

function MainLayoutHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, signOut } = useAuth()

  let current = NAV_ITEMS.find(item =>
    item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path),
  )?.label
  if (location.pathname === '/settings') {
    current = '系统设置'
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
      <div className="h-full flex items-center gap-2 px-4 min-w-0 border-r border-zinc-200">
        <div className="flex flex-col gap-0.5 whitespace-nowrap">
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
