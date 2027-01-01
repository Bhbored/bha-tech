import { lazy } from 'react'
import { Navigate, Route } from 'react-router-dom'
import { ErrorBanner } from '../shared/components/PortalPrimitives'
import { RoleGuard } from '../shared/components/RoleGuard'
import { PortalProviders, ProtectedPortal } from './PortalGuards'

const ProjectsPage = lazy(() => import('../projects/ProjectsPage'))
const LoginPage = lazy(() => import('../auth/LoginPage'))
const DashboardPage = lazy(() => import('../dashboard/DashboardPage'))
const TransactionsPage = lazy(() => import('../transactions/TransactionsPage'))
const StakeholdersPage = lazy(() => import('../stakeholders/StakeholdersPage'))
const MonthsPage = lazy(() => import('../financial-months/MonthsPage'))
const UsersPage = lazy(() => import('../users/UsersPage'))
const AuditPage = lazy(() => import('../audit/AuditPage'))

const forbidden = <ErrorBanner message="Your account does not have access to this page." />

export function portalRoutes() {
  return (
    <Route element={<PortalProviders />}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/portal" element={<ProtectedPortal />}>
        <Route index element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:projectId" element={<ProjectsPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="stakeholders" element={<StakeholdersPage />} />
        <Route path="months" element={<MonthsPage />} />
        <Route path="users" element={<RoleGuard allow={['admin']} fallback={forbidden}><UsersPage /></RoleGuard>} />
        <Route path="audit" element={<RoleGuard allow={['admin']} fallback={forbidden}><AuditPage /></RoleGuard>} />
        <Route path="*" element={<Navigate to="/portal" replace />} />
      </Route>
    </Route>
  )
}
