import type { CurrencyCode, TransactionStatus, TransactionType } from '../types/finance'
import type { CreateTransactionInput, UpdateTransactionInput } from '../types/transaction'
import type { FinancialTransaction } from './finance'
import type { Paginated, PaginationQuery } from './pagination'

export interface TransactionFilters extends PaginationQuery {
  financialMonthId?: string
  transactionType?: TransactionType
  stakeholderId?: string
  currency?: CurrencyCode
  category?: string
  dateFrom?: string
  dateTo?: string
  status?: TransactionStatus
  search?: string
}

export interface AllocationInput {
  stakeholderId: string
  allocationPercentage: number
  allocatedAmount: number
}

export interface TransactionRepository {
  getTransactions(filters: TransactionFilters): Promise<Paginated<FinancialTransaction>>
  getTransactionById(id: string): Promise<FinancialTransaction>
  createTransaction(input: CreateTransactionInput, allocations?: AllocationInput[]): Promise<FinancialTransaction>
  updateTransaction(id: string, input: UpdateTransactionInput): Promise<FinancialTransaction>
  softDeleteTransaction(id: string): Promise<void>
}
