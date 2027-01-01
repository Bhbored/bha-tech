import { Link } from 'react-router-dom'
import { apiFetch } from '../shared/api/api'
import { useQuery } from '@tanstack/react-query'
import { usePortalArgsMutation, usePortalMutation } from '@/app/features/portal/shared/api/query'
import type { FormEvent } from 'react'
import { useCallback, useState } from 'react'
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
import { Pagination } from '@/app/features/portal/shared/components/Pagination'
import { SidePanel } from '@/app/features/portal/shared/components/SidePanel'
import { monthsQuery } from '@/app/features/portal/financial-months/financialMonthService'
import { stakeholdersQuery } from '@/app/features/portal/stakeholders/stakeholderService'
import { transactionRepository } from '@/app/features/portal/transactions/transactionService'
import { formatDate, formatLabel, formatMoney, formatMonthLabel, formatUtcDate } from 'bha-shared'
import { DEFAULT_PAGE_SIZE } from 'bha-shared'
import type {
  CreateTransactionInput,
  CurrencyCode,
  TransactionType,
} from 'bha-shared'

const transactionTypes: TransactionType[] = [
  'expense',
  'capital_contribution',
  'reimbursement',
  'withdrawal',
  'settlement',
  'income',
  'adjustment',
]

const emptyForm = {
  title: '',
  amount: '',
  currency_code: 'USD' as CurrencyCode,
  transaction_type: 'expense' as TransactionType,
  status: 'confirmed' as const,
  transaction_date: formatUtcDate(new Date()),
  category: '',
  description: '',
  paid_by_stakeholder_id: '',
  beneficiary_stakeholder_id: '',
  is_shared_expense: true,
  financial_month_id: '',
}

export default function TransactionsPage() {
  const monthsResult = useQuery(monthsQuery())
  const stakes = useQuery(stakeholdersQuery(true))
  const projects = useQuery({ queryKey: ["projects"], queryFn: () => apiFetch<{ id: string; name: string }[]>("/api/projects") })
  const months = monthsResult.data ?? []
  const stakeholders = stakes.data ?? []
  const [preferredMonth, setMonthId] = useState('')
  const [transactionType, setTransactionType] = useState<TransactionType | ''>('')
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [panelOpen, setPanelOpen] = useState(false)
  const selectedMonth = months.find(row => row.id === preferredMonth) ?? months.find(row => row.status === 'open') ?? months[0]
  const monthId = selectedMonth?.id ?? ''
  const canAddTransaction = selectedMonth?.status === 'open'
  const filters = { financialMonthId: monthId, transactionType: transactionType || undefined, page, pageSize: DEFAULT_PAGE_SIZE }
  const transactions = useQuery({ queryKey: ['transactions', filters], enabled: Boolean(monthId), queryFn: () => transactionRepository.getTransactions(filters) })
  const affected = ['transactions', 'closing', 'dashboard', 'stakeholder-ledger', 'audit']
  const create = usePortalArgsMutation(transactionRepository.createTransaction, affected)
  const deletion = usePortalMutation(transactionRepository.softDeleteTransaction, affected)
  const rows = transactions.data?.data ?? []
  const totalItems = transactions.data?.totalItems ?? 0
  const pageSize = transactions.data?.pageSize ?? DEFAULT_PAGE_SIZE
  const loading = monthsResult.isPending || stakes.isPending || (Boolean(monthId) && transactions.isPending)
  const saving = create.isPending || deletion.isPending
  const queryError = (monthsResult.error ?? stakes.error ?? transactions.error)?.message

  const closePanel = useCallback(() => {
    setPanelOpen(false)
    setForm((current) => ({
      ...emptyForm,
      financial_month_id: current.financial_month_id || monthId,
    }))
  }, [monthId])

  const openPanel = () => {
    if (!canAddTransaction) return
    setError('')
    setForm((current) => ({
      ...emptyForm,
      financial_month_id: monthId || current.financial_month_id,
    }))
    setPanelOpen(true)
  }

  const onMonthChange = (next: string) => { setMonthId(next); setPage(1); setError('') }
  const onTypeChange = (next: TransactionType | '') => { setTransactionType(next); setPage(1); setError('') }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const input: CreateTransactionInput = {
        financial_month_id: form.financial_month_id,
        transaction_type: form.transaction_type,
        status: form.status,
        amount: Number(form.amount),
        currency_code: form.currency_code,
        paid_by_stakeholder_id: form.paid_by_stakeholder_id || null,
        beneficiary_stakeholder_id: form.beneficiary_stakeholder_id || null,
        transaction_date: form.transaction_date,
        title: form.title.trim(),
        description: form.description.trim() || null,
        category: form.category.trim() || null,
        receipt_path: null,
        external_reference: null,
        is_shared_expense: form.transaction_type === 'expense' ? form.is_shared_expense : false,
      }

      const allocations =
        input.transaction_type === 'expense' && input.is_shared_expense
          ? stakeholders
              .filter((row) => row.is_active)
              .map((row) => ({
                stakeholderId: row.id,
                allocationPercentage: Number(row.expense_share_percentage),
                allocatedAmount: (Number(form.amount) * Number(row.expense_share_percentage)) / 100,
              }))
          : []

      await create.mutateAsync([input, allocations])
      closePanel()
      setPage(1)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to create transaction.')
    }
  }

  const remove = async (id: string) => {
    setError('')
    try {
      await deletion.mutateAsync(id)
      const nextPage = rows.length === 1 && page > 1 ? page - 1 : page
      setPage(nextPage)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to delete transaction.')
    }
  }

  return (
    <div className="space-y-6">
      <PageIntro
        kicker="Ledger"
        title="Transactions"
        description="Expenses, contributions, reimbursements, and adjustments for the selected financial month."
        action={
          <RoleGuard
            allow={['admin']}
            fallback={
              <p className="text-sm text-muted">Only admins can add transactions.</p>
            }
          >
            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <button
                type="button"
                className={buttonPrimaryClass}
                disabled={!canAddTransaction}
                title={
                  !selectedMonth
                    ? 'Create a financial month first (Dashboard → Ensure current month).'
                    : selectedMonth.status === 'closed'
                      ? 'This month is closed. Reopen it or switch to an open month.'
                      : undefined
                }
                onClick={openPanel}
              >
                Add transaction
              </button>
              {!canAddTransaction ? (
                <p className="max-w-xs text-right text-xs text-muted">
                  {!selectedMonth
                    ? 'No financial month yet — open one from Dashboard or Months & Closing.'
                    : 'Selected month is closed. Pick an open month or reopen it.'}
                </p>
              ) : null}
            </div>
          </RoleGuard>
        }
      />

      <Panel className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <Field label="Financial month">
          <select
            className={controlClass}
            value={monthId}
            onChange={(event) => void onMonthChange(event.target.value)}
            disabled={!months.length}
          >
            {months.length === 0 ? <option value="">No months</option> : null}
            {months.map((row) => (
              <option key={row.id} value={row.id}>
                {formatMonthLabel(row.year, row.month)} ({row.status})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Type">
          <select
            className={controlClass}
            value={transactionType}
            onChange={(event) => void onTypeChange(event.target.value as TransactionType | '')}
            disabled={!monthId}
          >
            <option value="">All types</option>
            {transactionTypes.map((type) => (
              <option key={type} value={type}>
                {formatLabel(type)}
              </option>
            ))}
          </select>
        </Field>
        <p className="pb-2 text-sm text-muted">
          {selectedMonth
            ? `${totalItems} transaction${totalItems === 1 ? '' : 's'} in this month`
            : 'Open a month from Months & Closing first.'}
        </p>
      </Panel>

      {error || queryError ? <ErrorBanner message={error || queryError || ""} /> : null}

      {loading ? <LoadingBlock label="Loading transactions…" /> : null}

      {!loading && rows.length === 0 ? (
        <EmptyState
          title="No transactions"
          description="Add expenses or contributions for this month to populate the ledger."
        />
      ) : null}

      {!loading && rows.length > 0 ? (
        <Panel className="overflow-x-auto p-0 sm:p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-4 font-bold">Title</th>
                <th className="px-5 py-4 font-bold">Type</th>
                <th className="px-5 py-4 font-bold">Date</th>
                <th className="px-5 py-4 font-bold">Amount</th>
                <th className="px-5 py-4 font-bold">Status</th>
                <th className="px-5 py-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70 hover:bg-background-soft">
                  <td className="px-5 py-4">
                    <p className="font-bold">{row.title}</p>
                    <p className="mt-1 text-xs text-muted">{row.category || 'Uncategorized'}</p>
                    {row.project_id ? <Link className="text-accent" to={'/portal/projects/' + row.project_id}>
                      {projects.data?.find(project => project.id === row.project_id)?.name ?? 'Open project'}
                    </Link> : <span className="text-xs text-muted">Company</span>}
                  </td>
                  <td className="px-5 py-4 capitalize text-muted">{formatLabel(row.transaction_type)}</td>
                  <td className="px-5 py-4 text-muted">{formatDate(row.transaction_date)}</td>
                  <td className="px-5 py-4 font-bold text-accent">
                    {formatMoney(row.amount, row.currency_code)}
                  </td>
                  <td className="px-5 py-4 capitalize text-muted">{row.status}</td>
                  <td className="px-5 py-4">
                    {!row.project_id && selectedMonth?.status === 'open' && <RoleGuard allow={['admin']}>
                      <button type="button" className={buttonGhostClass} onClick={() => void remove(row.id)}>
                        Delete
                      </button>
                    </RoleGuard>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            currentPage={page}
            pageSize={pageSize}
            totalItems={totalItems}
            disabled={loading}
            onPageChange={setPage}
          />
        </Panel>
      ) : null}

      <SidePanel
        open={panelOpen}
        title="New transaction"
        description={
          selectedMonth
            ? `Posting to ${formatMonthLabel(selectedMonth.year, selectedMonth.month)}.`
            : 'Select an open financial month first.'
        }
        onClose={closePanel}
        widthClassName="max-w-lg"
        footer={
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              form="transaction-form"
              className={buttonPrimaryClass}
              disabled={saving || !form.financial_month_id}
            >
              {saving ? 'Saving…' : 'Create transaction'}
            </button>
            <button type="button" className={buttonGhostClass} onClick={closePanel} disabled={saving}>
              Cancel
            </button>
          </div>
        }
      >
        <form id="transaction-form" className="grid gap-4" onSubmit={submit}>
          <Field label="Title">
            <input
              required
              className={controlClass}
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            />
          </Field>
          <Field label="Type">
            <select
              className={controlClass}
              value={form.transaction_type}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  transaction_type: event.target.value as TransactionType,
                }))
              }
            >
              {transactionTypes.map((type) => (
                <option key={type} value={type}>
                  {formatLabel(type)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Amount">
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              className={controlClass}
              value={form.amount}
              onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
            />
          </Field>
          <Field label="Currency">
            <input className={controlClass} value="USD" readOnly />
          </Field>
          <Field label="Date">
            <input
              type="date"
              required
              className={controlClass}
              value={form.transaction_date}
              onChange={(event) =>
                setForm((current) => ({ ...current, transaction_date: event.target.value }))
              }
            />
          </Field>
          <Field label="Category">
            <input
              className={controlClass}
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            />
          </Field>
          <Field label="Paid by">
            <select
              className={controlClass}
              value={form.paid_by_stakeholder_id}
              onChange={(event) =>
                setForm((current) => ({ ...current, paid_by_stakeholder_id: event.target.value }))
              }
            >
              <option value="">None</option>
              {stakeholders.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.display_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Beneficiary">
            <select
              className={controlClass}
              value={form.beneficiary_stakeholder_id}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  beneficiary_stakeholder_id: event.target.value,
                }))
              }
            >
              <option value="">None</option>
              {stakeholders.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.display_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Description">
            <textarea
              rows={3}
              className={`${controlClass} py-3`}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
          </Field>
          {form.transaction_type === 'expense' ? (
            <label className="flex min-h-11 items-center gap-3 text-sm font-bold">
              <input
                type="checkbox"
                checked={form.is_shared_expense}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    is_shared_expense: event.target.checked,
                  }))
                }
              />
              Shared expense (allocate by stakeholder expense share)
            </label>
          ) : null}
        </form>
      </SidePanel>
    </div>
  )
}
