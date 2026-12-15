import type { ExpenseAllocation, FinancialMonth, FinancialTransaction, Stakeholder } from '@prisma/client'
import { MonthStatus, TransactionStatus, TransactionType } from '@prisma/client'
import { Decimal } from '@prisma/client/runtime/library'
import { AppError } from './errors'

const SUPPORTED = new Set(['USD'])

function num(value: Decimal | number): number {
  return typeof value === 'number' ? value : Number(value)
}

export function ensureSupportedCurrency(currencyCode: string) {
  if (!SUPPORTED.has(currencyCode)) {
    throw new AppError('Only USD is supported.')
  }
}

export function ensureMonthOpen(month: FinancialMonth) {
  if (month.status === MonthStatus.closed) {
    throw new AppError('Financial month is closed.')
  }
}

export function validateExpenseAllocations(
  transaction: FinancialTransaction,
  allocations: ExpenseAllocation[],
): boolean {
  if (
    transaction.transactionType !== TransactionType.expense ||
    !transaction.isSharedExpense ||
    transaction.status !== TransactionStatus.confirmed ||
    transaction.deletedAt
  ) {
    return true
  }

  // Empty allocations are allowed — closing applies default expense shares.
  if (allocations.length === 0) return true

  const percentageSum = allocations.reduce((sum, a) => sum + num(a.allocationPercentage), 0)
  const amountSum = allocations.reduce((sum, a) => sum + num(a.allocatedAmount), 0)

  return Math.abs(percentageSum - 100) < 0.0001 && Math.abs(amountSum - num(transaction.amount)) < 0.01
}

export function validateAllocationInputs(
  expenseAmount: number,
  allocations: { allocationPercentage: number; allocatedAmount: number }[],
) {
  if (allocations.length === 0) {
    throw new AppError('Expense allocations are required for shared expenses.')
  }

  const percentageSum = allocations.reduce((sum, a) => sum + a.allocationPercentage, 0)
  const amountSum = allocations.reduce((sum, a) => sum + a.allocatedAmount, 0)

  if (Math.abs(percentageSum - 100) >= 0.0001 || Math.abs(amountSum - expenseAmount) >= 0.01) {
    throw new AppError('Expense allocations must total 100 percent and equal the expense amount.')
  }
}

export function validateActiveExpenseShares(stakeholders: Stakeholder[]): boolean {
  const total = stakeholders.reduce((sum, s) => sum + num(s.expenseSharePercentage), 0)
  // Allow 0.01 slack for common splits like 33.33×3 before remainder normalization.
  return Math.abs(total - 100) < 0.015
}

export function validateActiveOwnershipShares(stakeholders: Stakeholder[]): boolean {
  const total = stakeholders.reduce((sum, s) => sum + num(s.ownershipPercentage), 0)
  return Math.abs(total - 100) < 0.015
}
