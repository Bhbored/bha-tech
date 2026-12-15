export type UserRole = 'cofounder' | 'stakeholder' | 'employee'
export type CurrencyCode = 'USD'
export type TransactionType =
  | 'expense'
  | 'capital_contribution'
  | 'reimbursement'
  | 'withdrawal'
  | 'settlement'
  | 'income'
  | 'adjustment'
export type TransactionStatus = 'draft' | 'confirmed' | 'cancelled'
export type MonthStatus = 'open' | 'closed'

export interface Profile {
  id: string
  full_name: string
  email: string | null
  role: UserRole
  avatar_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Stakeholder {
  id: string
  profile_id: string
  display_name: string
  ownership_percentage: number
  expense_share_percentage: number
  joined_on: string
  left_on: string | null
  is_active: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface FinancialMonth {
  id: string
  year: number
  month: number
  status: MonthStatus
  opened_at: string
  closed_at: string | null
  closed_by: string | null
  reopened_at: string | null
  reopened_by: string | null
  closing_notes: string | null
  created_at: string
  updated_at: string
}

export interface FinancialTransaction {
  id: string
  financial_month_id: string
  transaction_type: TransactionType
  status: TransactionStatus
  amount: number
  currency_code: CurrencyCode
  paid_by_stakeholder_id: string | null
  beneficiary_stakeholder_id: string | null
  created_by: string
  transaction_date: string
  title: string
  description: string | null
  category: string | null
  receipt_path: string | null
  external_reference: string | null
  is_shared_expense: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface ExpenseAllocation {
  id: string
  transaction_id: string
  stakeholder_id: string
  allocation_percentage: number
  allocated_amount: number
  created_at: string
}

export interface MonthlyClosing {
  id: string
  financial_month_id: string
  closed_by: string
  closed_at: string
  notes: string | null
  created_at: string
}

export interface MonthlyStakeholderBalance {
  id: string
  monthly_closing_id: string
  stakeholder_id: string
  currency_code: CurrencyCode
  expenses_paid: number
  expense_liability: number
  capital_contributed: number
  reimbursements_received: number
  withdrawals_received: number
  settlements_paid: number
  settlements_received: number
  income_attributed: number
  adjustments_net: number
  opening_balance: number
  period_net_change: number
  closing_balance: number
  created_at: string
}

export interface AuditLog {
  id: string
  actor_profile_id: string | null
  action: string
  entity_type: string
  entity_id: string | null
  old_values: unknown
  new_values: unknown
  created_at: string
}

export interface TransactionFilters {
  financialMonthId?: string
  transactionType?: TransactionType
  stakeholderId?: string
  currency?: CurrencyCode
  category?: string
  dateFrom?: string
  dateTo?: string
  status?: TransactionStatus
  search?: string
  page?: number
  pageSize?: number
}

export interface Paginated<T> {
  data: T[]
  totalItems: number
  pageSize: number
  currentPage: number
  totalPages: number
}

export interface AllocationInput {
  stakeholderId: string
  allocationPercentage: number
  allocatedAmount: number
}

export type CreateTransactionInput = Omit<
  FinancialTransaction,
  'id' | 'created_at' | 'updated_at' | 'deleted_at' | 'created_by'
>

export type UpdateTransactionInput = Partial<Omit<CreateTransactionInput, 'financial_month_id'>>

export interface TransactionRepository {
  getTransactions(filters: TransactionFilters): Promise<Paginated<FinancialTransaction>>
  getTransactionById(id: string): Promise<FinancialTransaction>
  createTransaction(input: CreateTransactionInput, allocations?: AllocationInput[]): Promise<FinancialTransaction>
  updateTransaction(id: string, input: UpdateTransactionInput): Promise<FinancialTransaction>
  softDeleteTransaction(id: string): Promise<void>
}

/** Positive balance: company owes stakeholder. Negative: stakeholder owes company. Never combine currencies. */
export function describeBalance(name: string, amount: number, currency: CurrencyCode) {
  const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(Math.abs(amount))
  if (amount > 0) return `Company owes ${name} ${formatted}`
  if (amount < 0) return `${name} owes the company ${formatted}`
  return `${name} is settled`
}
