import type { FinancialTransaction } from '../interfaces/finance'

export type CreateTransactionInput = Omit<
  FinancialTransaction,
  'id' | 'created_at' | 'updated_at' | 'deleted_at' | 'created_by'
>

export type UpdateTransactionInput = Partial<Omit<CreateTransactionInput, 'financial_month_id'>>
