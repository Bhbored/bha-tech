import type { MonthlyPreview, StakeholderLedger } from 'bha-shared'
import {
  AppRole,
  MonthStatus,
  type Prisma,
  TransactionType,
  type ExpenseAllocation,
  type FinancialTransaction,
  type Stakeholder,
} from '@prisma/client'
import { AppError } from '../domain/errors'
import { prisma } from '../repositories/database'
import { recordClosing, removeClosing } from '../repositories/monthlyClosings'
import { serializeBalance, serializeStakeholder } from '../repositories/serializers'
import { writeAuditLog } from './audit'
import { getStakeholderIdForUser } from './stakeholder'
import { getConfirmedByMonth } from './transaction'
import {
  validateActiveExpenseShares,
  validateExpenseAllocations,
  validateActiveOwnershipShares,
} from '../domain/financeValidation'

type TxWithAllocations = FinancialTransaction & { allocations: ExpenseAllocation[] }

async function assertCofounder(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { id: userId } })
  if (!profile || profile.role !== AppRole.cofounder) {
    throw new AppError('Cofounder role required.', 403)
  }
}

function num(value: { toString(): string } | number) {
  return typeof value === 'number' ? value : Number(value)
}

/** Liability for one stakeholder on one expense (shared only). */
function liabilityOnExpense(
  expense: TxWithAllocations,
  stakeholderId: string,
  stakeholderSharePct: number,
): number {
  if (expense.transactionType !== TransactionType.expense || !expense.isSharedExpense) {
    return 0
  }

  if (expense.allocations.length > 0) {
    return expense.allocations
      .filter((a) => a.stakeholderId === stakeholderId)
      .reduce((sum, a) => sum + num(a.allocatedAmount), 0)
  }

  // No explicit allocations → apply default expense share
  return (num(expense.amount) * stakeholderSharePct) / 100
}

function adjustmentsForStakeholder(
  transactions: TxWithAllocations[],
  stakeholder: Stakeholder,
): number {
  let total = 0
  const ownershipPct = num(stakeholder.ownershipPercentage)

  for (const t of transactions) {
    if (t.transactionType !== TransactionType.adjustment) continue
    const amount = num(t.amount)
    const paid = t.paidByStakeholderId === stakeholder.id
    const received = t.beneficiaryStakeholderId === stakeholder.id

    if (paid) total += amount
    if (received) total -= amount

    // Company-level adjustment (no payer/beneficiary): distribute by ownership
    if (!t.paidByStakeholderId && !t.beneficiaryStakeholderId) {
      total += (amount * ownershipPct) / 100
    }
  }

  return total
}

export async function getMonthlyPreview(monthId: string): Promise<MonthlyPreview> {
  const transactions = await getConfirmedByMonth(monthId)

  const byCurrencyMap = new Map<
    string,
    {
      currencyCode: string
      expenses: number
      contributions: number
      reimbursements: number
      withdrawals: number
      settlements: number
      income: number
      adjustments: number
    }
  >()

  for (const t of transactions) {
    const entry = byCurrencyMap.get(t.currencyCode) ?? {
      currencyCode: t.currencyCode,
      expenses: 0,
      contributions: 0,
      reimbursements: 0,
      withdrawals: 0,
      settlements: 0,
      income: 0,
      adjustments: 0,
    }
    const amount = Number(t.amount)
    if (t.transactionType === TransactionType.expense) entry.expenses += amount
    if (t.transactionType === TransactionType.capital_contribution) entry.contributions += amount
    if (t.transactionType === TransactionType.reimbursement) entry.reimbursements += amount
    if (t.transactionType === TransactionType.withdrawal) entry.withdrawals += amount
    if (t.transactionType === TransactionType.settlement) entry.settlements += amount
    if (t.transactionType === TransactionType.income) entry.income += amount
    if (t.transactionType === TransactionType.adjustment) entry.adjustments += amount
    byCurrencyMap.set(t.currencyCode, entry)
  }

  const byCurrency = [...byCurrencyMap.values()]
    .sort((a, b) => a.currencyCode.localeCompare(b.currencyCode))
    .map((c) => ({
      currency_code: c.currencyCode,
      expenses: c.expenses,
      contributions: c.contributions,
      reimbursements: c.reimbursements,
      withdrawals: c.withdrawals,
      settlements: c.settlements,
      income: c.income,
      adjustments: c.adjustments,
    }))

  const active = await prisma.stakeholder.findMany({ where: { isActive: true } })
  const sharesOk = validateActiveExpenseShares(active)

  const allocationsValid = !transactions.some((t) => {
    if (t.transactionType !== TransactionType.expense || !t.isSharedExpense) return false
    if (t.allocations.length === 0) return !sharesOk
    return !validateExpenseAllocations(t, t.allocations)
  })

  return { by_currency: byCurrency, allocations_valid: allocationsValid }
}

async function getOpeningBalance(
  stakeholderId: string,
  currencyCode: string,
  year: number,
  month: number,
  db: Prisma.TransactionClient,
) {
  const previous = await db.monthlyStakeholderBalance.findFirst({
    where: {
      stakeholderId,
      currencyCode,
      monthlyClosing: {
        financialMonth: {
          OR: [{ year: { lt: year } }, { year, month: { lt: month } }],
          status: MonthStatus.closed,
        },
      },
    },
    orderBy: [
      { monthlyClosing: { financialMonth: { year: 'desc' } } },
      { monthlyClosing: { financialMonth: { month: 'desc' } } },
    ],
  })

  return previous ? Number(previous.closingBalance) : 0
}

export async function closeMonth(monthId: string, notes: string | null | undefined, actorId: string) {
  return prisma.$transaction(async (tx) => {
    await assertCofounder(actorId)

    const month = await tx.financialMonth.findUnique({ where: { id: monthId } })
    if (!month) throw new AppError('Financial month not found.', 404)
    if (month.status !== MonthStatus.open) {
      throw new AppError('Financial month is already closed.')
    }

    const transactions = (await getConfirmedByMonth(monthId, tx)) as TxWithAllocations[]
    const activeStakeholders = await tx.stakeholder.findMany({ where: { isActive: true } })

    const invalidExpense = transactions.find(
      (t) =>
        t.transactionType === TransactionType.expense &&
        t.isSharedExpense &&
        t.allocations.length > 0 &&
        !validateExpenseAllocations(t, t.allocations),
    )
    if (invalidExpense) {
      throw new AppError(`Shared expense ${invalidExpense.id} has invalid allocations.`)
    }

    const hasUnallocatedSharedExpenses = transactions.some(
      (t) =>
        t.transactionType === TransactionType.expense &&
        t.isSharedExpense &&
        t.allocations.length === 0,
    )
    if (hasUnallocatedSharedExpenses && !validateActiveExpenseShares(activeStakeholders)) {
      throw new AppError('Active expense shares must total 100 percent to close with unallocated shared expenses.')
    }

    const hasIncomeOrCompanyAdjustment = transactions.some(
      (t) =>
        t.transactionType === TransactionType.income ||
        (t.transactionType === TransactionType.adjustment &&
          !t.paidByStakeholderId &&
          !t.beneficiaryStakeholderId),
    )
    if (hasIncomeOrCompanyAdjustment && !validateActiveOwnershipShares(activeStakeholders)) {
      throw new AppError('Active ownership percentages must total 100 percent to distribute income/adjustments.')
    }

    const currencies = [...new Set(transactions.map((t) => t.currencyCode))]
    if (currencies.length === 0) currencies.push('USD')

    const closingId = crypto.randomUUID()
    const balancesData: Array<{
      id: string
      stakeholderId: string
      currencyCode: string
      expensesPaid: number
      expenseLiability: number
      capitalContributed: number
      reimbursementsReceived: number
      withdrawalsReceived: number
      settlementsPaid: number
      settlementsReceived: number
      incomeAttributed: number
      adjustmentsNet: number
      openingBalance: number
      periodNetChange: number
      closingBalance: number
    }> = []

    for (const stakeholder of activeStakeholders) {
      const sharePct = num(stakeholder.expenseSharePercentage)
      const ownershipPct = num(stakeholder.ownershipPercentage)

      for (const currency of currencies) {
        const rows = transactions.filter((t) => t.currencyCode === currency)

        const expensesPaid = rows
          .filter(
            (t) =>
              t.transactionType === TransactionType.expense && t.paidByStakeholderId === stakeholder.id,
          )
          .reduce((sum, t) => sum + num(t.amount), 0)

        // Shared expenses: allocations if present, else default expense shares.
        // Company-paid shared (no paid_by) still create liability — partners owe the company.
        const expenseLiability = rows
          .filter((t) => t.transactionType === TransactionType.expense)
          .reduce((sum, t) => sum + liabilityOnExpense(t, stakeholder.id, sharePct), 0)

        const capitalContributed = rows
          .filter(
            (t) =>
              t.transactionType === TransactionType.capital_contribution &&
              t.beneficiaryStakeholderId === stakeholder.id,
          )
          .reduce((sum, t) => sum + num(t.amount), 0)

        const reimbursementsReceived = rows
          .filter(
            (t) =>
              t.transactionType === TransactionType.reimbursement &&
              t.beneficiaryStakeholderId === stakeholder.id,
          )
          .reduce((sum, t) => sum + num(t.amount), 0)

        const withdrawalsReceived = rows
          .filter(
            (t) =>
              t.transactionType === TransactionType.withdrawal &&
              t.beneficiaryStakeholderId === stakeholder.id,
          )
          .reduce((sum, t) => sum + num(t.amount), 0)

        const settlementsPaid = rows
          .filter(
            (t) =>
              t.transactionType === TransactionType.settlement &&
              t.paidByStakeholderId === stakeholder.id,
          )
          .reduce((sum, t) => sum + num(t.amount), 0)

        const settlementsReceived = rows
          .filter(
            (t) =>
              t.transactionType === TransactionType.settlement &&
              t.beneficiaryStakeholderId === stakeholder.id,
          )
          .reduce((sum, t) => sum + num(t.amount), 0)

        const totalIncome = rows
          .filter((t) => t.transactionType === TransactionType.income)
          .reduce((sum, t) => sum + num(t.amount), 0)
        const incomeAttributed = (totalIncome * ownershipPct) / 100

        const adjustmentsNet = adjustmentsForStakeholder(rows, stakeholder)

        const openingBalance = await getOpeningBalance(stakeholder.id, currency, month.year, month.month, tx)
        const periodNetChange =
          expensesPaid -
          expenseLiability +
          capitalContributed -
          reimbursementsReceived -
          withdrawalsReceived +
          settlementsPaid -
          settlementsReceived +
          incomeAttributed +
          adjustmentsNet

        balancesData.push({
          id: crypto.randomUUID(),
          stakeholderId: stakeholder.id,
          currencyCode: currency,
          expensesPaid,
          expenseLiability,
          capitalContributed,
          reimbursementsReceived,
          withdrawalsReceived,
          settlementsPaid,
          settlementsReceived,
          incomeAttributed,
          adjustmentsNet,
          openingBalance,
          periodNetChange,
          closingBalance: openingBalance + periodNetChange,
        })
      }
    }

    await recordClosing(tx, { id: closingId, monthId, actorId, notes: notes ?? null, balances: balancesData })

    await writeAuditLog({
      actorProfileId: actorId,
      action: 'month_closed',
      entityType: 'financial_month',
      entityId: monthId,
      newValues: { closing_id: closingId, notes },
    }, tx)

    return closingId
  }, { isolationLevel: 'Serializable' })
}

export async function reopenMonth(monthId: string, reason: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    await assertCofounder(actorId)

    if (!reason?.trim()) throw new AppError('Reopening reason is required.')

    const month = await tx.financialMonth.findUnique({ where: { id: monthId } })
    if (!month) throw new AppError('Financial month not found.', 404)
    if (month.status !== MonthStatus.closed) throw new AppError('Month is not closed.')

    const laterClosed = await tx.financialMonth.findFirst({
      where: {
        status: MonthStatus.closed,
        OR: [{ year: { gt: month.year } }, { year: month.year, month: { gt: month.month } }],
      },
    })
    if (laterClosed) throw new AppError('Reopen later closed months first.')

    await removeClosing(tx, monthId, actorId)

    await writeAuditLog({
      actorProfileId: actorId,
      action: 'month_reopened',
      entityType: 'financial_month',
      entityId: monthId,
      newValues: { reason },
    }, tx)
  }, { isolationLevel: 'Serializable' })
}

export async function getBalancesByMonth(monthId: string) {
  const closing = await prisma.monthlyClosing.findUnique({
    where: { financialMonthId: monthId },
    include: { balances: true },
  })
  if (!closing) return []
  return closing.balances.map(serializeBalance)
}

export async function getCurrentUserBalances(userId: string) {
  const stakeholderId = await getStakeholderIdForUser(userId)
  if (!stakeholderId) return []

  const balances = await prisma.monthlyStakeholderBalance.findMany({
    where: { stakeholderId },
    orderBy: { createdAt: 'desc' },
  })
  return balances.map(serializeBalance)
}

export async function getStakeholderLedger(stakeholderId: string): Promise<StakeholderLedger | null> {
  const stakeholder = await prisma.stakeholder.findUnique({ where: { id: stakeholderId } })
  if (!stakeholder) return null

  const balances = await prisma.monthlyStakeholderBalance.findMany({
    where: { stakeholderId },
    include: {
      monthlyClosing: {
        include: { financialMonth: true },
      },
    },
    orderBy: [
      { monthlyClosing: { financialMonth: { year: 'desc' } } },
      { monthlyClosing: { financialMonth: { month: 'desc' } } },
    ],
  })

  return {
    stakeholder: serializeStakeholder(stakeholder),
    balances: balances.map((row) => ({
      ...serializeBalance(row),
      year: row.monthlyClosing.financialMonth.year,
      month: row.monthlyClosing.financialMonth.month,
      month_label: `${row.monthlyClosing.financialMonth.year}-${String(row.monthlyClosing.financialMonth.month).padStart(2, '0')}`,
    })),
  }
}
