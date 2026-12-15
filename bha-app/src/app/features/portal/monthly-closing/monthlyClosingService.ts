import { apiFetch } from '@/app/features/portal/shared/api/api'
import { dataError } from '@/app/features/portal/shared/lib/dataError'
import type { MonthlyStakeholderBalance } from 'bha-shared'

export interface MonthlyPreview {
  by_currency: Array<{
    currency_code: string
    expenses: number
    contributions: number
    reimbursements: number
    withdrawals: number
    settlements: number
    income: number
    adjustments: number
  }>
  allocations_valid: boolean
}

export async function getMonthlyClosingPreview(monthId: string): Promise<MonthlyPreview> {
  try {
    return await apiFetch<MonthlyPreview>(`/api/monthly-closing/${monthId}/preview`)
  } catch (error) {
    throw dataError('Loading monthly closing preview', error)
  }
}

export async function closeFinancialMonth(monthId: string, notes?: string): Promise<string> {
  try {
    const result = await apiFetch<{ closing_id: string }>(`/api/monthly-closing/${monthId}/close`, {
      method: 'POST',
      body: JSON.stringify({ notes: notes ?? null }),
    })
    return result.closing_id
  } catch (error) {
    throw dataError('Closing financial month', error)
  }
}

export async function reopenFinancialMonth(monthId: string, reason: string) {
  if (!reason.trim()) throw new Error('A reopening reason is required.')
  try {
    await apiFetch<void>(`/api/monthly-closing/${monthId}/reopen`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    })
  } catch (error) {
    throw dataError('Reopening financial month', error)
  }
}

export async function getStakeholderBalances(monthId: string): Promise<MonthlyStakeholderBalance[]> {
  try {
    return await apiFetch<MonthlyStakeholderBalance[]>(`/api/monthly-closing/${monthId}/balances`)
  } catch (error) {
    throw dataError('Loading stakeholder balances', error)
  }
}

export type StakeholderLedgerBalance = MonthlyStakeholderBalance & {
  year: number
  month: number
  month_label: string
}

export type StakeholderLedger = {
  stakeholder: import('bha-shared').Stakeholder
  balances: StakeholderLedgerBalance[]
}

export async function getStakeholderLedger(stakeholderId: string): Promise<StakeholderLedger> {
  try {
    return await apiFetch<StakeholderLedger>(`/api/stakeholders/${stakeholderId}/ledger`)
  } catch (error) {
    throw dataError('Loading stakeholder ledger', error)
  }
}
