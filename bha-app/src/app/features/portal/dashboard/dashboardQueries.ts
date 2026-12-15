import { dataError } from '@/app/features/portal/shared/lib/dataError'
import type { CurrencyCode, FinancialMonth, FinancialTransaction, MonthlyStakeholderBalance } from 'bha-shared'
import { getStakeholderBalances, getMonthlyClosingPreview } from '@/app/features/portal/monthly-closing/monthlyClosingService'
import { transactionRepository } from '@/app/features/portal/transactions/transactionService'

export interface CurrencySummary {
  currency: CurrencyCode
  expenses: number
  contributions: number
}

export interface DashboardData {
  month: FinancialMonth
  totals: CurrencySummary[]
  balances: MonthlyStakeholderBalance[]
  recent: FinancialTransaction[]
  missingAllocationCount: number
}

export async function getDashboardData(month: FinancialMonth): Promise<DashboardData> {
  try {
    const [transactions, balances, preview] = await Promise.all([
      transactionRepository.getTransactions({
        financialMonthId: month.id,
        status: 'confirmed',
        page: 1,
        pageSize: 8,
      }),
      getStakeholderBalances(month.id).catch(() => [] as MonthlyStakeholderBalance[]),
      getMonthlyClosingPreview(month.id).catch(() => null),
    ])

    const totals: CurrencySummary[] = (['USD'] as const).map((currency) => ({
      currency,
      expenses: transactions.data
        .filter((row) => row.currency_code === currency && row.transaction_type === 'expense')
        .reduce((sum, row) => sum + Number(row.amount), 0),
      contributions: transactions.data
        .filter(
          (row) => row.currency_code === currency && row.transaction_type === 'capital_contribution',
        )
        .reduce((sum, row) => sum + Number(row.amount), 0),
    }))

    return {
      month,
      totals,
      balances,
      recent: transactions.data,
      missingAllocationCount: preview && !preview.allocations_valid ? 1 : 0,
    }
  } catch (error) {
    throw dataError('Loading dashboard', error)
  }
}
