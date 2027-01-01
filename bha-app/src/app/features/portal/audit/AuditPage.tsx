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

function groupBy<T>(rows: T[], key: (value: T) => string) {
  const groups = new Map<string, T[]>()
  for (const row of rows) {
    const name = key(row)
    const group = groups.get(name)
    if (group) group.push(row)
    else groups.set(name, [row])
  }
  return Object.fromEntries(groups)
}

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
      allow={['admin']}
      fallback={
        <EmptyState
          title="Audit restricted"
          description="Only admins can review the audit trail."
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
            {Object.entries(groupBy(rows, row => row.project_name ?? 'Company')).map(([scope, events]) =>
              <details key={scope} open className="border-b border-line p-4">
                <summary className="cursor-pointer font-semibold">{scope}</summary>
                {Object.entries(groupBy(events, row => row.operation_id ?? row.id)).map(([operation, group]) => (
                  <div key={operation} className="mt-3 border-l border-line pl-4">
                    {group?.map(row => (
                      <details key={row.id} className="py-1 text-sm">
                        <summary className="cursor-pointer">
                        {formatDate(row.created_at)} ? {formatLabel(row.action)} ? {formatLabel(row.entity_type)}
                          {row.entity_id && <span className="ml-2 font-mono text-xs text-muted">{row.entity_id}</span>}
                        </summary>
                        <p>Actor: {row.actor_name ?? (row.actor_profile_id ? 'Former account' : 'System')}</p>
                        {row.old_values != null && <pre className="overflow-auto p-2 text-xs">Before {JSON.stringify(row.old_values, null, 2)}</pre>}
                        {row.new_values != null && <pre className="overflow-auto p-2 text-xs">After {JSON.stringify(row.new_values, null, 2)}</pre>}
                      </details>
                    ))}
                  </div>
                ))}
              </details>
            )}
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
