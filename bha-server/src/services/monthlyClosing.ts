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

async function assertAdmin(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { id: userId } })
  if (!profile || profile.role !== AppRole.admin) {
    throw new AppError('Admin role required.', 403)
  }
}

function num(value: { toString(): string } | number) {
  return typeof value === 'number' ? value : Number(value)
}

function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100
}

function allocateMoney(amount: number, participants: Stakeholder[],
  field: 'expenseSharePercentage' | 'ownershipPercentage') {
  const cents = BigInt(Math.abs(Math.round(amount * 100)))
  const weights = participants.map(row => ({ id: row.id, weight: BigInt(Math.round(num(row[field]) * 10000)) }))
    .filter(row => row.weight > 0)
  const total = weights.reduce((sum, row) => sum + row.weight, 0n)
  if (total === 0n) return new Map<string, number>()
  const shares = weights.map(row => ({
    id: row.id, cents: cents * row.weight / total, remainder: cents * row.weight % total,
  })).sort((a, b) => a.remainder === b.remainder ? a.id.localeCompare(b.id) : a.remainder > b.remainder ? -1 : 1)
  const remaining = cents - shares.reduce((sum, row) => sum + row.cents, 0n)
  return new Map(shares.map((row, index) =>
    [row.id, Number(row.cents + (BigInt(index) < remaining ? 1n : 0n)) * Math.sign(amount) / 100]))
}

/** Liability for one stakeholder on one expense (shared only). */
function liabilityOnExpense(
  expense: TxWithAllocations,
  stakeholderId: string,
  defaults: Map<string, number> | undefined,
): number {
  if (expense.transactionType !== TransactionType.expense || !expense.isSharedExpense) {
    return 0
  }

  if (expense.projectId && expense.allocations.length === 0) return 0
  if (expense.allocations.length > 0) {
    return expense.allocations
      .filter((a) => a.stakeholderId === stakeholderId)
      .reduce((sum, a) => sum + num(a.allocatedAmount), 0)
  }

  // No explicit allocations → apply default expense share
  return defaults?.get(stakeholderId) ?? 0
}

function adjustmentsForStakeholder(
  transactions: TxWithAllocations[],
  stakeholder: Stakeholder,
  defaults: Map<string, Map<string, number>>,
): number {
  let total = 0

  for (const t of transactions) {
    if (t.transactionType !== TransactionType.adjustment) continue
    const amount = num(t.amount)
    const paid = t.paidByStakeholderId === stakeholder.id
    const received = t.beneficiaryStakeholderId === stakeholder.id

    if (paid) total += amount
    if (received) total -= amount

    // Company-level adjustment (no payer/beneficiary): distribute by ownership
    if (!t.paidByStakeholderId && !t.beneficiaryStakeholderId) {
      total += defaults.get(t.id)?.get(stakeholder.id) ?? 0
    }
  }

  return total
}

function isWithdrawal(type: TransactionType) {
  return type === TransactionType.withdrawal || type === TransactionType.project_payout ||
    type === TransactionType.funding_repayment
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
    if (isWithdrawal(t.transactionType)) entry.withdrawals += amount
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
    if (t.projectId || t.transactionType !== TransactionType.expense || !t.isSharedExpense) return false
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
    await assertAdmin(actorId)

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
        !t.projectId &&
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
        !t.projectId && t.allocations.length === 0,
    )
    if (hasUnallocatedSharedExpenses && !validateActiveExpenseShares(activeStakeholders)) {
      throw new AppError('Active expense shares must total 100 percent to close with unallocated shared expenses.')
    }

    const hasIncomeOrCompanyAdjustment = transactions.some(
      (t) =>
        (!t.projectId && t.transactionType === TransactionType.income) ||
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

    const expenseDefaults = new Map(transactions
      .filter(row => !row.projectId && row.transactionType === 'expense' && row.isSharedExpense && !row.allocations.length)
      .map(row => [row.id, allocateMoney(num(row.amount), activeStakeholders, 'expenseSharePercentage')]))
    const adjustmentDefaults = new Map(transactions
      .filter(row => !row.projectId && row.transactionType === 'adjustment' && !row.paidByStakeholderId && !row.beneficiaryStakeholderId)
      .map(row => [row.id, allocateMoney(num(row.amount), activeStakeholders, 'ownershipPercentage')]))
    const companyIncome = new Map(currencies.map(currency => [currency, allocateMoney(
      transactions.filter(row => !row.projectId && row.currencyCode === currency && row.transactionType === 'income')
        .reduce((sum, row) => sum + num(row.amount), 0),
      activeStakeholders, 'ownershipPercentage',
    )]))
    const participants = await tx.stakeholder.findMany()
    for (const stakeholder of participants) {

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
          .reduce((sum, t) => sum + liabilityOnExpense(t, stakeholder.id, expenseDefaults.get(t.id)), 0)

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
              isWithdrawal(t.transactionType) &&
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

        const approved = rows.filter(t => t.transactionType === 'project_distribution' && t.beneficiaryStakeholderId === stakeholder.id)
        const incomeAttributed = (companyIncome.get(currency)?.get(stakeholder.id) ?? 0) + approved.reduce((sum, t) => sum + num(t.amount), 0)

        const adjustmentsNet = adjustmentsForStakeholder(rows, stakeholder, adjustmentDefaults)

        const openingBalance = await getOpeningBalance(stakeholder.id, currency, month.year, month.month, tx)
        const periodNetChange = roundMoney(
          expensesPaid -
          expenseLiability +
          capitalContributed -
          reimbursementsReceived -
          withdrawalsReceived +
          settlementsPaid -
          settlementsReceived +
          incomeAttributed +
          adjustmentsNet)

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
          closingBalance: roundMoney(openingBalance + periodNetChange),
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
    await assertAdmin(actorId)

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
