import { apiFetch } from '../shared/api/api'
import { useQuery } from '@tanstack/react-query'
import { Banknote, CircleAlert, PiggyBank, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePortalMutation } from '@/app/features/portal/shared/api/query'
import { useSession } from '@/app/features/portal/providers/session'
import { useState } from 'react'
import { RoleGuard } from '@/app/features/portal/shared/components/RoleGuard'
import {
  EmptyState,
  ErrorBanner,
  LoadingBlock,
  PageIntro,
  Panel,
  StatCard,
  buttonPrimaryClass,
} from '@/app/features/portal/shared/components/PortalPrimitives'
import { getDashboardData } from '@/app/features/portal/dashboard/dashboardQueries'
import {
  monthsQuery,
  getOrCreateCurrentFinancialMonth,
} from '@/app/features/portal/financial-months/financialMonthService'
import { formatLabel, formatMoney, formatMonthLabel, formatDate } from 'bha-shared'
import { describeBalance } from 'bha-shared'

export default function DashboardPage() {
  const { data: session } = useSession()
  if (session?.user?.hasFinanceAccess === false) {
    return <div className="space-y-5">
      <PageIntro kicker="Overview" title="Company portal" description="Find your assigned projects and their team." />
      <Link to="/portal/projects" className={buttonPrimaryClass}>Open projects</Link>
    </div>
  }
  return <FinanceDashboard />
}

function FinanceDashboard() {
  const { data: session } = useSession()
  const projects = useQuery({ queryKey: ['projects'], queryFn: () =>
    apiFetch<{ id: string; name: string; archived: boolean }[]>('/api/projects') })
  const [preferredId, setPreferredId] = useState<string>()
  const months = useQuery(monthsQuery())
  const month = months.data?.find(row => row.id === preferredId) ?? months.data?.find(row => row.status === 'open') ?? months.data?.[0]
  const dashboard = useQuery({ queryKey: ['dashboard', month?.id, month?.status], enabled: Boolean(month), queryFn: () => getDashboardData(month!) })
  const create = usePortalMutation(getOrCreateCurrentFinancialMonth, ['months'])
  const loading = months.isPending || (Boolean(month) && dashboard.isPending)
  const creating = create.isPending
  const data = dashboard.data
  const error = create.error?.message ?? months.error?.message ?? dashboard.error?.message

  const openCurrentMonth = () => create.mutate(undefined, { onSuccess: created => setPreferredId(created.id) })

  const usd = data?.totals.find((row) => row.currency === 'USD')

  return (
    <div className="space-y-6">
      <PageIntro
        kicker="Overview"
        title={`Welcome back, ${session?.user?.name ?? 'team'}.`}
        description="Track the open financial month, recent activity, and stakeholder balances from the finance API."
        action={
          <RoleGuard allow={['admin']}>
            <button
              type="button"
              className={buttonPrimaryClass}
              disabled={creating}
              onClick={openCurrentMonth}
            >
              {creating ? 'Opening…' : 'Ensure current month'}
            </button>
          </RoleGuard>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Active projects</h2>
          <Link to="/portal/projects" className="text-accent">All projects</Link>
        </div>
        {projects.error && <ErrorBanner message={projects.error.message} />}
        <div className="mt-3 flex flex-wrap gap-3">
          {projects.data?.filter(project => !project.archived).map(project =>
            <Link className="rounded border border-line px-3 py-2" key={project.id} to={'/portal/projects/' + project.id}>{project.name}</Link>)}
          {projects.data && !projects.data.some(project => !project.archived) && <p className="text-muted">No active projects yet.</p>}
        </div>
      </Panel>
      {error ? <ErrorBanner message={error} /> : null}
      {loading ? <LoadingBlock label="Loading dashboard…" /> : null}

      {!loading && !month ? (
        <EmptyState
          title="No financial month yet"
          description="Create the current financial month to start recording expenses, contributions, and closings."
        />
      ) : null}

      {!loading && month && data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Wallet size={20} />}
              label="Active month"
              value={formatMonthLabel(month.year, month.month)}
              hint={`Status: ${month.status}`}
            />
            <StatCard
              icon={<Banknote size={20} />}
              label="USD expenses"
              value={formatMoney(usd?.expenses ?? 0, 'USD')}
              hint="Confirmed expenses in recent page"
            />
            <StatCard
              icon={<PiggyBank size={20} />}
              label="USD contributions"
              value={formatMoney(usd?.contributions ?? 0, 'USD')}
              hint="Capital contributions in recent page"
            />
            <StatCard
              icon={<CircleAlert size={20} />}
              label="Allocation check"
              value={data.missingAllocationCount ? 'Needs review' : 'Valid'}
              hint={
                data.missingAllocationCount
                  ? 'Shared expenses are missing valid allocations.'
                  : 'Expense allocations look complete.'
              }
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Recent transactions</h2>
                <Link
                  to="/portal/transactions"
                  className="text-sm font-bold text-accent hover:text-foreground"
                >
                  View all
                </Link>
              </div>
              {data.recent.length === 0 ? (
                <p className="mt-6 text-sm text-muted">No confirmed transactions in this month yet.</p>
              ) : (
                <ul className="mt-5 divide-y divide-line">
                  {data.recent.map((row) => (
                    <li key={row.id} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-bold">{row.title}</p>
                        <p className="mt-1 text-xs capitalize text-muted">
                          {formatLabel(row.transaction_type)} · {formatDate(row.transaction_date)}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-accent">
                        {formatMoney(row.amount, row.currency_code)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Stakeholder balances</h2>
                <Link
                  to="/portal/months"
                  className="text-sm font-bold text-accent hover:text-foreground"
                >
                  Closing
                </Link>
              </div>
              {data.balances.length === 0 ? (
                <p className="mt-6 text-sm text-muted">
                  Balances appear after a month is closed, or from preview-related balance endpoints when
                  available.
                </p>
              ) : (
                <ul className="mt-5 space-y-3">
                  {data.balances.slice(0, 8).map((row) => (
                    <li key={row.id} className="rounded-sm border border-line bg-background-soft px-4 py-3">
                      <p className="text-sm font-bold">
                        {formatMoney(row.closing_balance, row.currency_code)}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted">
                        {describeBalance('Stakeholder', Number(row.closing_balance), row.currency_code)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      ) : null}
    </div>
  )
}
