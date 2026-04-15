import { createHashRouter } from 'react-router'
import { MainLayout } from '@/app/layouts/MainLayout'
import { ProtectedRoute } from '@/app/layouts/ProtectedRoute'
import { Login } from '@/app/pages/login'
import { DashboardPage } from '@/app/pages/dashboard'
import { TenantsPage } from '@/app/pages/tenants'
import { UsersPage } from '@/app/pages/users'
import { SettingsPage } from '@/app/pages/settings'

export const router = createHashRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/',
    Component: ProtectedRoute,
    children: [
      {
        Component: MainLayout,
        children: [
          { index: true, Component: DashboardPage },
          { path: 'tenants', Component: TenantsPage },
          { path: 'users', Component: UsersPage },
          { path: 'settings', Component: SettingsPage },
        ],
      },
    ],
  },
])
