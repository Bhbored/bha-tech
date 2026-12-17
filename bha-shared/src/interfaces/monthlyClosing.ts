import type { MonthlyStakeholderBalance, Stakeholder } from './finance'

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

export interface StakeholderLedgerBalance extends Omit<MonthlyStakeholderBalance, 'currency_code'> {
  currency_code: string
  year: number
  month: number
  month_label: string
}

export interface StakeholderLedger {
  stakeholder: Stakeholder
  balances: StakeholderLedgerBalance[]
}

export interface CloseMonthResponse {
  closing_id: string
}
