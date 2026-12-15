import { usePortalArgsMutation, usePortalMutation } from '@/app/features/portal/shared/api/query'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { CheckCircle2, CircleAlert, Lock, Unlock } from 'lucide-react'
import {
  EmptyState,
  ErrorBanner,
  Field,
  LoadingBlock,
  PageIntro,
  Panel,
  StatCard,
  buttonGhostClass,
  buttonPrimaryClass,
  controlClass,
} from '@/app/features/portal/shared/components/PortalPrimitives'
import { RoleGuard } from '@/app/features/portal/shared/components/RoleGuard'
import { ConfirmDialog } from '@/app/features/portal/shared/components/ConfirmDialog'
import {
  monthsQuery,
  getOrCreateCurrentFinancialMonth,
} from '@/app/features/portal/financial-months/financialMonthService'
import {
  closeFinancialMonth,
  getMonthlyClosingPreview,
  getStakeholderBalances,
  reopenFinancialMonth,
} from '@/app/features/portal/monthly-closing/monthlyClosingService'
import { stakeholdersQuery } from '@/app/features/portal/stakeholders/stakeholderService'
import { formatMoney, formatMonthLabel } from 'bha-shared'
import { describeBalance } from 'bha-shared'

export default function MonthsPage() {
  const monthsResult = useQuery(monthsQuery())
  const stakes = useQuery(stakeholdersQuery(true))
  const months = monthsResult.data ?? []
  const stakeholders = stakes.data
  const [preferredId, setSelectedId] = useState('')
  const selected = months.find(row => row.id === preferredId) ?? months.find(row => row.status === 'open') ?? months[0]
  const selectedId = selected?.id ?? ''
  const previewQuery = useQuery({ queryKey: ['closing', 'preview', selectedId], enabled: Boolean(selectedId), queryFn: () => getMonthlyClosingPreview(selectedId) })
  const balanceQuery = useQuery({ queryKey: ['closing', 'balances', selectedId], enabled: Boolean(selectedId), queryFn: () => getStakeholderBalances(selectedId) })
  const create = usePortalMutation(getOrCreateCurrentFinancialMonth, ['months'])
  const close = usePortalArgsMutation(closeFinancialMonth, ['months', 'closing', 'dashboard', 'stakeholder-ledger', 'audit'])
  const reopen = usePortalArgsMutation(reopenFinancialMonth, ['months', 'closing', 'dashboard', 'stakeholder-ledger', 'audit'])
  const [notes, setNotes] = useState('')
  const [reason, setReason] = useState('')
  const [confirmClose, setConfirmClose] = useState(false)
  const [confirmReopen, setConfirmReopen] = useState(false)
  const preview = previewQuery.data
  const balances = balanceQuery.data ?? []
  const loading = monthsResult.isPending || (Boolean(selectedId) && (previewQuery.isPending || balanceQuery.isPending))
  const busy = create.isPending || close.isPending || reopen.isPending
  const error = (create.error ?? close.error ?? reopen.error ?? monthsResult.error ?? stakes.error ?? previewQuery.error ?? balanceQuery.error)?.message
  const nameById = useMemo(() => new Map(stakeholders?.map(row => [row.id, row.display_name])), [stakeholders])
  const previewTotals = preview?.by_currency[0]

  const onSelect = (id: string) => {
    setSelectedId(id)
    setNotes('')
    setReason('')
    create.reset()
    close.reset()
    reopen.reset()
  }

  const ensureCurrent = () => create.mutate(undefined, { onSuccess: created => onSelect(created.id) })
  const runClose = () => close.mutate([selectedId, notes], { onSuccess: () => {
    setNotes('')
    setConfirmClose(false)
  } })
  const runReopen = () => reopen.mutate([selectedId, reason], { onSuccess: () => {
    setReason('')
    setConfirmReopen(false)
  } })

  return (
    <div className="space-y-6">
      <PageIntro
        kicker="Periods"
        title="Months & closing"
        description="Review activity for a period, check allocations, then lock drawers by closing the month."
        action={
          <RoleGuard allow={['cofounder']}>
            <button type="button" className={buttonPrimaryClass} disabled={busy} onClick={ensureCurrent}>
              {busy ? 'Working…' : 'Open current month'}
            </button>
          </RoleGuard>
        }
      />

      {error ? <ErrorBanner message={error} /> : null}
      {loading ? <LoadingBlock label="Loading financial months…" /> : null}

      {!loading && months.length === 0 ? (
        <EmptyState
          title="No financial months"
          description="Create the current month to begin recording transactions and running closings."
        />
      ) : null}

      {!loading && months.length > 0 && selected ? (
        <div className="grid gap-4 xl:grid-cols-[16rem_minmax(0,1fr)]">
          <Panel className="h-fit space-y-1 p-3">
            <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-muted">Periods</p>
            {months.map((row) => {
              const active = row.id === selectedId
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => void onSelect(row.id)}
                  className={`flex w-full min-h-11 items-center justify-between rounded-sm px-3 text-left text-sm font-bold ${
                    active
                      ? 'bg-primary/10 text-accent'
                      : 'text-muted hover:bg-background-soft hover:text-foreground'
                  }`}
                >
                  <span>{formatMonthLabel(row.year, row.month)}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] uppercase tracking-wide ${
                      row.status === 'open'
                        ? 'bg-success/10 text-success'
                        : 'bg-muted/20 text-muted'
                    }`}
                  >
                    {row.status}
                  </span>
                </button>
              )
            })}
          </Panel>

          <div className="space-y-4">
            <Panel>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="section-kicker">Selected period</p>
                  <h2 className="mt-2 text-2xl font-bold">
                    {formatMonthLabel(selected.year, selected.month)}
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    {selected.status === 'open'
                      ? 'Open — transactions can still be added or edited.'
                      : 'Closed — drawers are locked until reopened.'}
                  </p>
                  {selected.closing_notes ? (
                    <p className="mt-3 text-sm text-muted">Notes: {selected.closing_notes}</p>
                  ) : null}
                </div>
                <RoleGuard allow={['cofounder']}>
                  {selected.status === 'open' ? (
                    <button
                      type="button"
                      className={buttonPrimaryClass}
                      disabled={busy || preview?.allocations_valid === false}
                      onClick={() => setConfirmClose(true)}
                    >
                      <Lock className="mr-2" size={16} />
                      Close month
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={buttonGhostClass}
                      disabled={busy}
                      onClick={() => setConfirmReopen(true)}
                    >
                      <Unlock className="mr-2" size={16} />
                      Reopen month
                    </button>
                  )}
                </RoleGuard>
              </div>
            </Panel>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon={
                  preview?.allocations_valid ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <CircleAlert size={20} />
                  )
                }
                label="Allocations"
                value={preview ? (preview.allocations_valid ? 'Valid' : 'Needs fix') : '—'}
                hint={
                  preview?.allocations_valid
                    ? 'Shared expenses look complete.'
                    : 'Fix shared expense allocations before closing.'
                }
              />
              <StatCard
                label="Expenses"
                value={formatMoney(previewTotals?.expenses ?? 0, 'USD')}
                hint="Confirmed expenses this month"
              />
              <StatCard
                label="Income"
                value={formatMoney(previewTotals?.income ?? 0, 'USD')}
                hint="Company income this month"
              />
              <StatCard
                label="Contributions"
                value={formatMoney(previewTotals?.contributions ?? 0, 'USD')}
                hint="Capital put in by stakeholders"
              />
            </div>

            {previewTotals ? (
              <Panel>
                <h3 className="text-lg font-bold">Month activity</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(
                    [
                      ['Reimbursements', previewTotals.reimbursements],
                      ['Withdrawals', previewTotals.withdrawals],
                      ['Settlements', previewTotals.settlements],
                      ['Adjustments', previewTotals.adjustments],
                    ] as const
                  ).map(([label, amount]) => (
                    <div key={label} className="rounded-sm border border-line bg-background-soft px-4 py-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
                      <p className="mt-2 text-sm font-bold">{formatMoney(amount, 'USD')}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            ) : null}

            <Panel>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold">Stakeholder drawers</h3>
                <p className="text-xs text-muted">
                  {selected.status === 'closed'
                    ? 'Locked balances from closing'
                    : 'Appear after you close this month'}
                </p>
              </div>
              {balances.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  No drawers yet. Close the month to calculate who owes whom.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {balances.map((row) => {
                    const name = nameById.get(row.stakeholder_id) ?? 'Stakeholder'
                    const closing = Number(row.closing_balance)
                    return (
                      <article
                        key={row.id}
                        className="rounded-sm border border-line bg-background-soft px-4 py-4"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="font-bold">{name}</p>
                            <p className="mt-1 text-sm text-muted">
                              {describeBalance(name, closing, row.currency_code)}
                            </p>
                          </div>
                          <p
                            className={`text-lg font-bold ${
                              closing > 0 ? 'text-success' : closing < 0 ? 'text-danger' : 'text-muted'
                            }`}
                          >
                            {formatMoney(closing, row.currency_code)}
                          </p>
                        </div>
                        <div className="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-4">
                          <p>Paid {formatMoney(row.expenses_paid, row.currency_code)}</p>
                          <p>Share {formatMoney(row.expense_liability, row.currency_code)}</p>
                          <p>Income {formatMoney(row.income_attributed ?? 0, row.currency_code)}</p>
                          <p>Net {formatMoney(row.period_net_change, row.currency_code)}</p>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </Panel>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmClose}
        title="Close this month?"
        description={
          <>
            Closing locks transactions and writes stakeholder drawers for{' '}
            <span className="font-semibold text-foreground">
              {selected ? formatMonthLabel(selected.year, selected.month) : 'this period'}
            </span>
            .
            <div className="mt-4">
              <Field label="Closing notes (optional)">
                <textarea
                  rows={3}
                  className={`${controlClass} py-3`}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </Field>
            </div>
          </>
        }
        confirmLabel="Close month"
        cancelLabel="Cancel"
        busy={busy}
        onCancel={() => setConfirmClose(false)}
        onConfirm={() => void runClose()}
      />

      <ConfirmDialog
        open={confirmReopen}
        title="Reopen this month?"
        description={
          <>
            Reopening deletes the stored closing balances so you can edit transactions again.
            <div className="mt-4">
              <Field label="Reason">
                <textarea
                  required
                  rows={3}
                  className={`${controlClass} py-3`}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              </Field>
            </div>
          </>
        }
        confirmLabel="Reopen month"
        cancelLabel="Cancel"
        tone="danger"
        busy={busy}
        onCancel={() => setConfirmReopen(false)}
        onConfirm={() => void runReopen()}
      />
    </div>
  )
}
