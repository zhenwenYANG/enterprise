import { createHashRouter } from 'react-router'
import { MainLayout } from '@/app/layouts/MainLayout'
import { ProtectedRoute } from '@/app/layouts/ProtectedRoute'
import { Login } from '@/app/pages/login'
import { DashboardPage } from '@/app/pages/dashboard'
import { TenantsPage } from '@/app/pages/tenants'
import { UsersPage } from '@/app/pages/users'
import { SettingsPage } from '@/app/pages/settings'
import { EfficiencyEvaluationPage } from '@/app/pages/efficiency-evaluation'
import { EvaluationDatasetDetailLayout } from '@/app/layouts/EvaluationDatasetDetailLayout'
import { EfficiencyEvaluationDatasetDetailPage } from '@/app/pages/efficiency-evaluation/EfficiencyEvaluationDatasetDetailPage'
import { PermissionGroupsPage } from '@/app/pages/permission-groups'
import { TerminalRoutingPage } from '@/app/pages/terminal-routing'
import { ModelGatewayPage } from '@/app/pages/model-gateway'
import { EfficiencyPlazaAppDetailPage, EfficiencyPlazaPage } from '@/app/pages/efficiency-plaza'
import { CloudDrivePage } from '@/app/pages/cloud-drive'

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
        path: 'efficiency-evaluation/dataset/:datasetId',
        Component: EvaluationDatasetDetailLayout,
        children: [{ index: true, Component: EfficiencyEvaluationDatasetDetailPage }],
      },
      {
        Component: MainLayout,
        children: [
          { index: true, Component: DashboardPage },
          { path: 'tenants', Component: TenantsPage },
          { path: 'users', Component: UsersPage },
          { path: 'efficiency-evaluation', Component: EfficiencyEvaluationPage },
          { path: 'permission-groups', Component: PermissionGroupsPage },
          { path: 'terminal-routing', Component: TerminalRoutingPage },
          { path: 'model-gateway', Component: ModelGatewayPage },
          { path: 'efficiency-plaza', Component: EfficiencyPlazaPage },
          { path: 'efficiency-plaza/app/:appId', Component: EfficiencyPlazaAppDetailPage },
          { path: 'cloud-drive', Component: CloudDrivePage },
          { path: 'settings', Component: SettingsPage },
        ],
      },
    ],
  },
])
