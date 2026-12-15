import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import {
  EmptyState,
  ErrorBanner,
  Field,
  LoadingBlock,
  PageIntro,
  Panel,
  controlClass,
} from '@/app/features/portal/shared/components/PortalPrimitives'
import { RoleGuard } from '@/app/features/portal/shared/components/RoleGuard'
import { Pagination } from '@/app/features/portal/shared/components/Pagination'
import { getAuditLogs } from '@/app/features/portal/audit/auditService'
import { AUDIT_ACTIONS, AUDIT_ENTITY_TYPES } from 'bha-shared'
import { DEFAULT_PAGE_SIZE } from 'bha-shared'
import { formatDate, formatLabel } from 'bha-shared'

export default function AuditPage() {
  const [action, setAction] = useState('')
  const [entityType, setEntityType] = useState('')
  const [page, setPage] = useState(1)
  const filters = { page, pageSize: DEFAULT_PAGE_SIZE, action, entityType }
  const audit = useQuery({ queryKey: ['audit', filters], queryFn: () => getAuditLogs(filters) })
  const rows = audit.data?.data ?? []
  const totalItems = audit.data?.totalItems ?? 0
  const pageSize = audit.data?.pageSize ?? DEFAULT_PAGE_SIZE
  const loading = audit.isPending
  const error = audit.error?.message

  const onActionChange = (next: string) => { setAction(next); setPage(1) }
  const onEntityTypeChange = (next: string) => { setEntityType(next); setPage(1) }

  return (
    <RoleGuard
      allow={['cofounder', 'employee']}
      fallback={
        <EmptyState
          title="Audit restricted"
          description="Only cofounder and employee roles can review the audit trail."
        />
      }
    >
      <div className="space-y-6">
        <PageIntro
          kicker="Compliance"
          title="Audit history"
          description="Recent create, update, close, and reopen actions recorded by the finance API."
        />

        <Panel className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <Field label="Action">
            <select
              className={controlClass}
              value={action}
              onChange={(event) => onActionChange(event.target.value)}
            >
              <option value="">All actions</option>
              {AUDIT_ACTIONS.map((value) => (
                <option key={value} value={value}>
                  {formatLabel(value)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Entity type">
            <select
              className={controlClass}
              value={entityType}
              onChange={(event) => onEntityTypeChange(event.target.value)}
            >
              <option value="">All types</option>
              {AUDIT_ENTITY_TYPES.map((value) => (
                <option key={value} value={value}>
                  {formatLabel(value)}
                </option>
              ))}
            </select>
          </Field>
          <p className="pb-2 text-sm text-muted">
            {totalItems} event{totalItems === 1 ? '' : 's'}
          </p>
        </Panel>

        {error ? <ErrorBanner message={error} /> : null}
        {loading ? <LoadingBlock label="Loading audit logs…" /> : null}

        {!loading && rows.length === 0 ? (
          <EmptyState title="No audit events" description="Actions will appear here as the team uses the portal." />
        ) : null}

        {!loading && rows.length > 0 ? (
          <Panel className="overflow-x-auto p-0 sm:p-0">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-4 font-bold">When</th>
                  <th className="px-5 py-4 font-bold">Action</th>
                  <th className="px-5 py-4 font-bold">Entity</th>
                  <th className="px-5 py-4 font-bold">Entity ID</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-line/70 hover:bg-background-soft">
                    <td className="px-5 py-4 text-muted">{formatDate(row.created_at)}</td>
                    <td className="px-5 py-4 font-bold capitalize">{formatLabel(row.action)}</td>
                    <td className="px-5 py-4 capitalize text-muted">{formatLabel(row.entity_type)}</td>
                    <td className="px-5 py-4 font-mono text-xs text-muted">{row.entity_id ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              currentPage={audit.data?.currentPage ?? page}
              pageSize={pageSize}
              totalItems={totalItems}
              disabled={loading}
              onPageChange={setPage}
            />
          </Panel>
        ) : null}
      </div>
    </RoleGuard>
  )
}
