import { createElement } from 'react'
import { createHashRouter, Navigate } from 'react-router'
import { MainLayout } from '@/app/layouts/MainLayout'
import { ProtectedRoute } from '@/app/layouts/ProtectedRoute'
import { Login } from '@/app/pages/login'
import { DashboardPage } from '@/app/pages/dashboard'
import { AgentBuilderPage } from '@/app/pages/agent-builder'
import { UsersPage } from '@/app/pages/users'
import { SettingsPage } from '@/app/pages/settings'
import { EfficiencyEvaluationPage } from '@/app/pages/efficiency-evaluation'
import { EnterpriseVectorStoreDetailLayout } from '@/app/layouts/EnterpriseVectorStoreDetailLayout'
import { EvaluationDatasetDetailLayout } from '@/app/layouts/EvaluationDatasetDetailLayout'
import { EfficiencyEvaluationDatasetDetailPage } from '@/app/pages/efficiency-evaluation/EfficiencyEvaluationDatasetDetailPage'
import { PermissionGroupsPage } from '@/app/pages/permission-groups'
import { TerminalRoutingPage } from '@/app/pages/terminal-routing'
import { ModelGatewayPage } from '@/app/pages/model-gateway'
import { EfficiencyPlazaAppDetailPage, EfficiencyPlazaPage } from '@/app/pages/efficiency-plaza'
import { CloudDrivePage } from '@/app/pages/cloud-drive'
import { ToolRegistrationPage } from '@/app/pages/tool-registration'
import { ToolRegistrationBiReportDetailPage } from '@/app/pages/tool-registration/ToolRegistrationBiReportDetailPage'
import { ToolRegistrationDatasetDeployPage } from '@/app/pages/tool-registration/ToolRegistrationDatasetDeployPage'
import { EnterpriseVectorStoreDetailPage, EnterpriseVectorStorePage } from '@/app/pages/enterprise-vector-store'
import { MemoryManagementPage } from '@/app/pages/memory-management'
import { DeviceManagementPage } from '@/app/pages/device-management'
import { VoiceIdentityPage } from '@/app/pages/voice-identity'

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
        path: 'enterprise-vector-store/file/:fileId',
        Component: EnterpriseVectorStoreDetailLayout,
        children: [{ index: true, Component: EnterpriseVectorStoreDetailPage }],
      },
      {
        Component: MainLayout,
        children: [
          { index: true, Component: DashboardPage },
          { path: 'agent-builder', Component: AgentBuilderPage },
          {
            path: 'tenants',
            Component: () => createElement(Navigate, { to: '/tool-registration', replace: true }),
          },
          { path: 'tool-registration', Component: ToolRegistrationPage },
          { path: 'tool-registration/dataset/deploy', Component: ToolRegistrationDatasetDeployPage },
          { path: 'tool-registration/bi-report/:reportId', Component: ToolRegistrationBiReportDetailPage },
          { path: 'users', Component: UsersPage },
          { path: 'efficiency-evaluation', Component: EfficiencyEvaluationPage },
          { path: 'permission-groups', Component: PermissionGroupsPage },
          { path: 'terminal-routing', Component: TerminalRoutingPage },
          { path: 'model-gateway', Component: ModelGatewayPage },
          { path: 'efficiency-plaza', Component: EfficiencyPlazaPage },
          { path: 'efficiency-plaza/app/:appId', Component: EfficiencyPlazaAppDetailPage },
          { path: 'cloud-drive', Component: CloudDrivePage },
          { path: 'enterprise-vector-store', Component: EnterpriseVectorStorePage },
          { path: 'memory-management', Component: MemoryManagementPage },
          { path: 'device-management', Component: DeviceManagementPage },
          { path: 'voice-identity', Component: VoiceIdentityPage },
          { path: 'settings', Component: SettingsPage },
        ],
      },
    ],
  },
])
