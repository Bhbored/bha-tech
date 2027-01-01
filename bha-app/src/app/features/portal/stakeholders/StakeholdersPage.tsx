import { useQuery } from '@tanstack/react-query'
import { useSession } from '@/app/features/portal/providers/session'
import { usePortalArgsMutation, usePortalMutation } from '@/app/features/portal/shared/api/query'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { Pencil, PanelRight, Trash2 } from 'lucide-react'
import {
  EmptyState,
  ErrorBanner,
  Field,
  LoadingBlock,
  PageIntro,
  Panel,
  buttonGhostClass,
  buttonPrimaryClass,
  controlClass,
} from '@/app/features/portal/shared/components/PortalPrimitives'
import { RoleGuard } from '@/app/features/portal/shared/components/RoleGuard'
import { ConfirmDialog } from '@/app/features/portal/shared/components/ConfirmDialog'
import { SidePanel } from '@/app/features/portal/shared/components/SidePanel'
import { listProfiles } from '@/app/features/portal/users/userService'
import {
  getStakeholderLedger,
} from '@/app/features/portal/monthly-closing/monthlyClosingService'
import {
  createStakeholder,
  deleteStakeholder,
  stakeholdersQuery,
  splitStakeholderShares,
  updateStakeholder,
} from '@/app/features/portal/stakeholders/stakeholderService'
import { formatDate, formatMoney, formatMonthLabel } from 'bha-shared'
import { formatUtcDate, percentageTotals, remainingPercentages, sharesAreComplete, type Stakeholder } from 'bha-shared'
import { describeBalance } from 'bha-shared'

type FormState = {
  profile_id: string
  originalProfileId: string
  display_name: string
  ownership_percentage: string
  expense_share_percentage: string
  joined_on: string
  notes: string
  is_active: boolean
}

function emptyCreateForm(rows: Stakeholder[]): FormState {
  const remaining = remainingPercentages(rows)
  return {
    profile_id: '',
    originalProfileId: '',
    display_name: '',
    ownership_percentage: String(remaining.ownership),
    expense_share_percentage: String(remaining.expenseShare),
    joined_on: formatUtcDate(new Date()),
    notes: '',
    is_active: true,
  }
}

function toEditForm(row: Stakeholder): FormState {
  return {
    profile_id: row.profile_id ?? "",
    originalProfileId: row.profile_id ?? '',
    display_name: row.display_name,
    ownership_percentage: String(Number(row.ownership_percentage)),
    expense_share_percentage: String(Number(row.expense_share_percentage)),
    joined_on: row.joined_on.slice(0, 10),
    notes: row.notes ?? '',
    is_active: row.is_active,
  }
}

export default function StakeholdersPage() {
  const role = useSession().data?.user?.role
  const stakeholdersQueryResult = useQuery(stakeholdersQuery(true))
  const profilesQuery = useQuery({ queryKey: ['profiles', 'users'], queryFn: listProfiles, enabled: role === 'admin' })
  const rows = stakeholdersQueryResult.data ?? []
  const profiles = profilesQuery.data ?? []
  const loading = stakeholdersQueryResult.isPending
  const affected = ['stakeholders', 'closing', 'dashboard', 'stakeholder-ledger', 'audit']
  const create = usePortalMutation(createStakeholder, affected)
  const update = usePortalArgsMutation(updateStakeholder, affected)
  const deletion = usePortalMutation(deleteStakeholder, affected)
  const split = usePortalMutation(splitStakeholderShares, affected)
  const saving = create.isPending || update.isPending || deletion.isPending || split.isPending
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'closed' | 'create' | 'edit' | 'detail'>('closed')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Stakeholder | null>(null)
  const [form, setForm] = useState<FormState>(() => emptyCreateForm([]))
  const ledgerQuery = useQuery({
    queryKey: ['stakeholder-ledger', editingId],
    queryFn: () => getStakeholderLedger(editingId!),
    enabled: mode === 'detail' && Boolean(editingId),
  })
  const ledger = ledgerQuery.data
  const ledgerLoading = ledgerQuery.isPending
  const queryError = (stakeholdersQueryResult.error ?? profilesQuery.error ?? (mode === 'detail' ? ledgerQuery.error : null))?.message
  const totals = percentageTotals(rows)
  const sharesComplete = sharesAreComplete(rows)
  const linkedProfileIds = new Set(rows.map(row => row.profile_id))
  const availableProfiles = profiles.filter(profile =>
    profile.id === form.originalProfileId || (profile.is_active && !linkedProfileIds.has(profile.id)),
  )

  const closePanel = () => {
    setMode('closed')
    setEditingId(null)

    setForm(emptyCreateForm(rows))
  }

  const openCreate = () => {
    setMode('create')
    setEditingId(null)

    setForm(emptyCreateForm(rows))
    setError('')
  }

  const openEdit = (row: Stakeholder) => {
    setMode('edit')
    setEditingId(row.id)

    setForm(toEditForm(row))
    setError('')
  }

  const openDetail = (row: Stakeholder) => {
    setMode('detail')
    setEditingId(row.id)
    setError('')
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      if (mode === 'edit' && editingId) {
        await update.mutateAsync([editingId, {
          ...(form.profile_id !== form.originalProfileId ? { profile_id: form.profile_id || null } : {}),
          display_name: form.display_name.trim(),
          ownership_percentage: Number(form.ownership_percentage),
          expense_share_percentage: Number(form.expense_share_percentage),
          notes: form.notes.trim() || null,
          is_active: form.is_active,
          left_on: form.is_active ? null : formatUtcDate(new Date()),
        }])
      } else {
        await create.mutateAsync({
          profile_id: form.profile_id || undefined,
          display_name: form.display_name.trim(),
          ownership_percentage: Number(form.ownership_percentage),
          expense_share_percentage: Number(form.expense_share_percentage),
          joined_on: form.joined_on,
          left_on: null,
          is_active: true,
          notes: form.notes.trim() || null,
        })
      }
      closePanel()

    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save stakeholder.')
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setError('')
    try {
      await deletion.mutateAsync(pendingDelete.id)
      if (editingId === pendingDelete.id) closePanel()
      setPendingDelete(null)

    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to delete stakeholder.')
    }
  }

  const splitEqually = () => {
    setError('')
    split.mutate(undefined, { onError: reason => setError(reason.message) })
  }

  return (
    <div className="space-y-6">
      <PageIntro
        kicker="Ownership"
        title="Stakeholders"
        description="Ownership and expense-share percentages used for shared expenses and monthly closings."
        action={
          <RoleGuard allow={['admin']}>
            <div className="flex flex-wrap gap-3">
              {!sharesComplete && rows.some((row) => row.is_active) ? (
                <button
                  type="button"
                  className={buttonGhostClass}
                  disabled={saving}
                  onClick={() => void splitEqually()}
                >
                  Fix to 100% (split equally)
                </button>
              ) : null}
              <button type="button" className={buttonPrimaryClass} onClick={openCreate}>
                Add stakeholder
              </button>
            </div>
          </RoleGuard>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Panel>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Active ownership</p>
          <p className="mt-2 text-3xl font-medium tracking-[-.04em]">{totals.ownership.toFixed(2)}%</p>
          {!sharesComplete ? (
            <p className="mt-2 text-xs text-danger">Should total 100%. Use “Fix to 100%” or edit the last person.</p>
          ) : null}
        </Panel>
        <Panel>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Active expense share</p>
          <p className="mt-2 text-3xl font-medium tracking-[-.04em]">{totals.expenseShare.toFixed(2)}%</p>
          {!sharesComplete ? (
            <p className="mt-2 text-xs text-danger">Should total 100%. 33.33×3 leaves 0.01 short.</p>
          ) : null}
        </Panel>
      </div>

      {error || queryError ? <ErrorBanner message={error || queryError || ""} /> : null}

      {loading ? <LoadingBlock label="Loading stakeholders…" /> : null}

      {!loading && rows.length === 0 ? (
        <EmptyState
          title="No stakeholders"
          description="Link profiles to ownership and expense-share records to allocate shared expenses."
        />
      ) : null}

      {!loading && rows.length > 0 ? (
        <Panel className="overflow-x-auto p-0 sm:p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-4 font-bold">Name</th>
                <th className="px-5 py-4 font-bold">Ownership</th>
                <th className="px-5 py-4 font-bold">Expense share</th>
                <th className="px-5 py-4 font-bold">Joined</th>
                <th className="px-5 py-4 font-bold">Status</th>
                <th className="px-5 py-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70 hover:bg-background-soft">
                  <td className="px-5 py-4">
                    <p className="font-bold">{row.display_name}</p>
                    {row.notes ? <p className="mt-1 text-xs text-muted">{row.notes}</p> : null}
                  </td>
                  <td className="px-5 py-4">{Number(row.ownership_percentage).toFixed(2)}%</td>
                  <td className="px-5 py-4">{Number(row.expense_share_percentage).toFixed(2)}%</td>
                  <td className="px-5 py-4 text-muted">{formatDate(row.joined_on)}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-lg px-2 py-1 text-xs font-bold ${
                        row.is_active ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                      }`}
                    >
                      {row.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={`${buttonGhostClass} px-3`}
                        disabled={saving || ledgerLoading}
                        aria-label={`View details for ${row.display_name}`}
                        title="Details"
                        onClick={() => void openDetail(row)}
                      >
                        <PanelRight size={16} />
                      </button>
                      <RoleGuard allow={['admin']}>
                        <button
                          type="button"
                          className={`${buttonGhostClass} px-3`}
                          disabled={saving}
                          aria-label={`Edit ${row.display_name}`}
                          title="Edit"
                          onClick={() => openEdit(row)}
                        >
                          <Pencil size={16} />
                        </button>
                        {row.is_active ? (
                          <button
                            type="button"
                            className={`${buttonGhostClass} px-3 text-danger hover:border-danger/30 hover:text-danger`}
                            disabled={saving}
                            aria-label={`Delete ${row.display_name}`}
                            title="Delete"
                            onClick={() => setPendingDelete(row)}
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : null}
                      </RoleGuard>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      ) : null}

      <SidePanel
        open={mode === 'create' || mode === 'edit'}
        title={mode === 'edit' ? 'Edit stakeholder' : 'New stakeholder'}
        description={
          mode === 'create'
            ? rows.filter((r) => r.is_active).length === 0
              ? 'First stakeholder defaults to 100% ownership and expense share.'
              : `Remaining defaults: ${form.ownership_percentage}% ownership / ${form.expense_share_percentage}% expense.`
            : 'Update ownership, expense share, or active status.'
        }
        onClose={closePanel}
        footer={
          <div className="flex flex-wrap gap-3">
            <button type="submit" form="stakeholder-form" className={buttonPrimaryClass} disabled={saving}>
              {saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create stakeholder'}
            </button>
            <button type="button" className={buttonGhostClass} onClick={closePanel} disabled={saving}>
              Cancel
            </button>
          </div>
        }
      >
        <form id="stakeholder-form" className="grid gap-4" onSubmit={submit}>
            <Field label="Portal account (optional)">
              <select
                className={controlClass}
                value={form.profile_id}
                onChange={(event) => {
                  const profile = profiles.find((row) => row.id === event.target.value)
                  setForm((current) => ({
                    ...current,
                    profile_id: event.target.value,
                    display_name: current.display_name || profile?.full_name || '',
                  }))
                }}
              >
                <option value="">No portal account</option>
                {form.originalProfileId && !availableProfiles.some(row => row.id === form.originalProfileId) && (
                  <option value={form.originalProfileId}>Linked account (details unavailable)</option>
                )}
                {availableProfiles.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.full_name} ({row.email}){row.is_active ? '' : ' — Disabled'}
                  </option>
                ))}
              </select>
              {mode === 'edit' && <span className="text-xs text-muted">The linked account can see this stakeholder's financial history.</span>}
            </Field>
          <Field label="Display name">
            <input
              required
              className={controlClass}
              value={form.display_name}
              onChange={(event) => setForm((current) => ({ ...current, display_name: event.target.value }))}
            />
          </Field>
          <Field label="Ownership %">
            <input
              required
              type="number"
              min="0"
              max="100"
              step="0.01"
              className={controlClass}
              value={form.ownership_percentage}
              onChange={(event) =>
                setForm((current) => ({ ...current, ownership_percentage: event.target.value }))
              }
            />
          </Field>
          <Field label="Expense share %">
            <input
              required
              type="number"
              min="0"
              max="100"
              step="0.01"
              className={controlClass}
              value={form.expense_share_percentage}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  expense_share_percentage: event.target.value,
                }))
              }
            />
          </Field>
          {mode === 'create' ? (
            <Field label="Joined on">
              <input
                type="date"
                required
                className={controlClass}
                value={form.joined_on}
                onChange={(event) => setForm((current) => ({ ...current, joined_on: event.target.value }))}
              />
            </Field>
          ) : (
            <Field label="Active">
              <select
                className={controlClass}
                value={form.is_active ? 'true' : 'false'}
                onChange={(event) =>
                  setForm((current) => ({ ...current, is_active: event.target.value === 'true' }))
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </Field>
          )}
          <Field label="Notes">
            <input
              className={controlClass}
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            />
          </Field>
        </form>
      </SidePanel>

      <SidePanel
        open={mode === 'detail'}
        title={ledger?.stakeholder.display_name ?? 'Stakeholder'}
        description="Ownership, expense share, and drawer balance with the company."
        onClose={closePanel}
        widthClassName="max-w-lg"
        footer={
          <div className="flex flex-wrap gap-3">
            <RoleGuard allow={['admin']}>
              {ledger ? (
                <button
                  type="button"
                  className={buttonPrimaryClass}
                  onClick={() => openEdit(ledger.stakeholder)}
                >
                  Edit
                </button>
              ) : null}
            </RoleGuard>
            <button type="button" className={buttonGhostClass} onClick={closePanel}>
              Close
            </button>
          </div>
        }
      >
        {ledgerLoading || !ledger ? (
          <LoadingBlock label="Loading ledger…" />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-sm border border-line bg-background-soft p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Owns company</p>
                <p className="mt-2 text-2xl font-bold">
                  {Number(ledger.stakeholder.ownership_percentage).toFixed(2)}%
                </p>
              </div>
              <div className="rounded-sm border border-line bg-background-soft p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Expense share</p>
                <p className="mt-2 text-2xl font-bold">
                  {Number(ledger.stakeholder.expense_share_percentage).toFixed(2)}%
                </p>
              </div>
            </div>

            {(() => {
              const latest = ledger.balances[0]
              if (!latest) {
                return (
                  <p className="text-sm text-muted">
                    No closed-month drawer yet. Close a month to see whether the company owes them or
                    they owe the company.
                  </p>
                )
              }
              const amount = Number(latest.closing_balance)
              return (
                <div className="rounded-sm border border-line bg-background-soft p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">
                    Latest drawer · {formatMonthLabel(latest.year, latest.month)}
                  </p>
                  <p
                    className={`mt-2 text-2xl font-bold ${
                      amount > 0 ? 'text-success' : amount < 0 ? 'text-danger' : 'text-foreground'
                    }`}
                  >
                    {formatMoney(amount, latest.currency_code)}
                  </p>
                  <p className="mt-2 text-sm text-muted">
                    {describeBalance(ledger.stakeholder.display_name, amount, latest.currency_code)}
                  </p>
                  <div className="mt-4 grid gap-2 text-xs text-muted sm:grid-cols-2">
                    <p>Paid {formatMoney(latest.expenses_paid, latest.currency_code)}</p>
                    <p>Their share {formatMoney(latest.expense_liability, latest.currency_code)}</p>
                    <p>Capital {formatMoney(latest.capital_contributed, latest.currency_code)}</p>
                    <p>Income share {formatMoney(latest.income_attributed ?? 0, latest.currency_code)}</p>
                    <p>Net change {formatMoney(latest.period_net_change, latest.currency_code)}</p>
                    <p>Opening {formatMoney(latest.opening_balance, latest.currency_code)}</p>
                  </div>
                </div>
              )
            })()}

            <div>
              <h3 className="text-sm font-bold">Closing history</h3>
              {ledger.balances.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No closings recorded for this stakeholder.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {ledger.balances.map((row) => (
                    <li
                      key={row.id}
                      className="flex items-center justify-between gap-3 rounded-sm border border-line px-3 py-3 text-sm"
                    >
                      <span className="text-muted">{formatMonthLabel(row.year, row.month)}</span>
                      <span className="font-bold">
                        {formatMoney(row.closing_balance, row.currency_code)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="text-xs text-muted">
              Joined {formatDate(ledger.stakeholder.joined_on)} ·{' '}
              {ledger.stakeholder.is_active ? 'Active' : 'Inactive'}
              {ledger.stakeholder.notes ? ` · ${ledger.stakeholder.notes}` : ''}
            </div>
          </div>
        )}
      </SidePanel>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Remove stakeholder?"
        description={
          pendingDelete ? (
            <>
              <span className="font-semibold text-foreground">{pendingDelete.display_name}</span> will be
              deactivated and their ownership/expense shares set to 0%. Past transactions stay linked.
            </>
          ) : null
        }
        confirmLabel="Remove"
        cancelLabel="Keep"
        tone="danger"
        busy={saving}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
