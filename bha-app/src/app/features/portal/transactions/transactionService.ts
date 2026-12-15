import { apiFetch } from '@/app/features/portal/shared/api/api'
import { dataError } from '@/app/features/portal/shared/lib/dataError'
import { DEFAULT_PAGE_SIZE } from 'bha-shared'
import type {
  AllocationInput,
  CreateTransactionInput,
  FinancialTransaction,
  Paginated,
  TransactionFilters,
} from 'bha-shared'

function toQuery(filters: TransactionFilters) {
  const params = new URLSearchParams()
  if (filters.financialMonthId) params.set('financialMonthId', filters.financialMonthId)
  if (filters.transactionType) params.set('transactionType', filters.transactionType)
  if (filters.stakeholderId) params.set('stakeholderId', filters.stakeholderId)
  if (filters.currency) params.set('currency', filters.currency)
  if (filters.category) params.set('category', filters.category)
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)
  if (filters.status) params.set('status', filters.status)
  if (filters.search) params.set('search', filters.search)
  params.set('page', String(filters.page ?? 1))
  params.set('pageSize', String(filters.pageSize ?? DEFAULT_PAGE_SIZE))
  return params.toString()
}

export const transactionRepository = {
  async getTransactions(filters: TransactionFilters): Promise<Paginated<FinancialTransaction>> {
    try {
      const qs = toQuery(filters)
      return await apiFetch<Paginated<FinancialTransaction>>(`/api/transactions${qs ? `?${qs}` : ''}`)
    } catch (error) {
      throw dataError('Loading transactions', error)
    }
  },

  async createTransaction(
    input: CreateTransactionInput,
    allocations?: AllocationInput[],
  ): Promise<FinancialTransaction> {
    try {
      return await apiFetch<FinancialTransaction>('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
          financial_month_id: input.financial_month_id,
          transaction_type: input.transaction_type,
          status: input.status,
          amount: input.amount,
          currency_code: input.currency_code,
          paid_by_stakeholder_id: input.paid_by_stakeholder_id,
          beneficiary_stakeholder_id: input.beneficiary_stakeholder_id,
          transaction_date: input.transaction_date,
          title: input.title,
          description: input.description,
          category: input.category,
          external_reference: input.external_reference,
          is_shared_expense: input.is_shared_expense,
          allocations,
        }),
      })
    } catch (error) {
      throw dataError('Creating transaction', error)
    }
  },

  async softDeleteTransaction(id: string): Promise<void> {
    try {
      await apiFetch<void>(`/api/transactions/${id}`, { method: 'DELETE' })
    } catch (error) {
      throw dataError('Deleting transaction', error)
    }
  },
}
