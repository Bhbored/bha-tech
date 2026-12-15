import {
  AppRole,
  Prisma,
  TransactionStatus,
  TransactionType,
  type FinancialTransaction,
} from '@prisma/client'
import { isCofounder, isCofounderOrEmployee } from '../domain/roles'
import { AppError } from '../domain/errors'
import { buildPaginatedResponse, normalizePagination } from 'bha-shared'
import { prisma } from '../repositories/database'
import { serializeAllocation, serializeTransaction } from '../repositories/serializers'
import { writeAuditLog } from './audit'
import { getStakeholderIdForUser } from './stakeholder'
import {
  ensureMonthOpen,
  ensureSupportedCurrency,
  validateAllocationInputs,
  validateExpenseAllocations,
} from '../domain/financeValidation'

export type AllocationInput = {
  stakeholderId: string
  allocationPercentage: number
  allocatedAmount: number
}

export type TransactionFilters = {
  financialMonthId?: string
  transactionType?: TransactionType
  stakeholderId?: string
  currency?: string
  category?: string
  dateFrom?: string
  dateTo?: string
  status?: TransactionStatus
  search?: string
  page?: number
  pageSize?: number
}

async function getRole(userId: string): Promise<AppRole> {
  const profile = await prisma.profile.findUnique({ where: { id: userId } })
  if (!profile) throw new AppError('Profile not found.', 404)
  return profile.role
}

function snapshotTransaction(transaction: FinancialTransaction) {
  return {
    id: transaction.id,
    financialMonthId: transaction.financialMonthId,
    transactionType: transaction.transactionType,
    status: transaction.status,
    amount: Number(transaction.amount),
    currencyCode: transaction.currencyCode,
    paidByStakeholderId: transaction.paidByStakeholderId,
    beneficiaryStakeholderId: transaction.beneficiaryStakeholderId,
    title: transaction.title,
    isSharedExpense: transaction.isSharedExpense,
    deletedAt: transaction.deletedAt,
  }
}

async function ensureCanCreate(
  request: {
    transactionType: TransactionType
    beneficiaryStakeholderId?: string | null
  },
  userId: string,
) {
  if (isCofounderOrEmployee(await getRole(userId))) return

  const stakeholderId = await getStakeholderIdForUser(userId)
  if (
    request.transactionType === TransactionType.capital_contribution &&
    request.beneficiaryStakeholderId === stakeholderId
  ) {
    return
  }

  throw new AppError('Not authorized.', 403)
}

async function ensureCanView(transaction: FinancialTransaction, userId: string) {
  if (isCofounderOrEmployee(await getRole(userId))) return

  const stakeholderId = await getStakeholderIdForUser(userId)
  if (
    transaction.createdBy === userId ||
    transaction.paidByStakeholderId === stakeholderId ||
    transaction.beneficiaryStakeholderId === stakeholderId
  ) {
    return
  }

  throw new AppError('Not authorized.', 403)
}

async function ensureCanModify(transaction: FinancialTransaction, userId: string) {
  const role = await getRole(userId)
  if (isCofounder(role)) return
  // Employees may edit their own transactions; cofounders already returned above.
  if (isCofounderOrEmployee(role) && transaction.createdBy === userId) return

  throw new AppError('Not authorized.', 403)
}

function buildAllocations(transactionId: string, inputs: AllocationInput[]) {
  return inputs.map((a) => ({
    transactionId,
    stakeholderId: a.stakeholderId,
    allocationPercentage: a.allocationPercentage,
    allocatedAmount: a.allocatedAmount,
  }))
}

export async function getFilteredTransactions(filters: TransactionFilters, userId: string) {
  const elevated = isCofounderOrEmployee(await getRole(userId))
  const stakeholderId = await getStakeholderIdForUser(userId)
  const { currentPage, pageSize, skip } = normalizePagination({
    page: filters.page,
    pageSize: filters.pageSize,
  })

  const where: Prisma.FinancialTransactionWhereInput = {
    deletedAt: null,
    ...(filters.financialMonthId ? { financialMonthId: filters.financialMonthId } : {}),
    ...(filters.transactionType ? { transactionType: filters.transactionType } : {}),
    ...(filters.currency ? { currencyCode: filters.currency } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.dateFrom || filters.dateTo
      ? {
          transactionDate: {
            ...(filters.dateFrom ? { gte: new Date(filters.dateFrom) } : {}),
            ...(filters.dateTo ? { lte: new Date(filters.dateTo) } : {}),
          },
        }
      : {}),
    ...(filters.search
      ? {
          OR: [
            { title: { contains: filters.search, mode: 'insensitive' } },
            { description: { contains: filters.search, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(filters.stakeholderId
      ? {
          OR: [
            { paidByStakeholderId: filters.stakeholderId },
            { beneficiaryStakeholderId: filters.stakeholderId },
            { allocations: { some: { stakeholderId: filters.stakeholderId } } },
          ],
        }
      : {}),
    ...(!elevated
      ? {
          OR: [
            { createdBy: userId },
            ...(stakeholderId
              ? [
                  { paidByStakeholderId: stakeholderId },
                  { beneficiaryStakeholderId: stakeholderId },
                ]
              : []),
          ],
        }
      : {}),
  }

  const [items, totalItems] = await Promise.all([
    prisma.financialTransaction.findMany({
      where,
      orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
      skip,
      take: pageSize,
    }),
    prisma.financialTransaction.count({ where }),
  ])

  return buildPaginatedResponse(items.map(serializeTransaction), totalItems, currentPage, pageSize)
}

export async function getTransactionById(id: string, userId: string) {
  const transaction = await prisma.financialTransaction.findFirst({
    where: { id, deletedAt: null },
    include: { allocations: true },
  })
  if (!transaction) return { transaction: null, allocations: [] }

  await ensureCanView(transaction, userId)

  return {
    transaction: serializeTransaction(transaction),
    allocations: transaction.allocations.map(serializeAllocation),
  }
}

export async function createTransaction(
  request: {
    financialMonthId: string
    transactionType: TransactionType
    status?: TransactionStatus
    amount: number
    currencyCode: string
    paidByStakeholderId?: string | null
    beneficiaryStakeholderId?: string | null
    transactionDate?: string
    title: string
    description?: string | null
    category?: string | null
    externalReference?: string | null
    isSharedExpense?: boolean
    allocations?: AllocationInput[]
  },
  userId: string,
) {
  return prisma.$transaction(async (tx) => {
    await ensureCanCreate(request, userId)

    const month = await tx.financialMonth.findUnique({ where: { id: request.financialMonthId } })
    if (!month) throw new AppError('Financial month not found.', 404)

    ensureMonthOpen(month)
    ensureSupportedCurrency(request.currencyCode)

    if (!Number.isFinite(request.amount) || request.amount <= 0) throw new AppError('Amount must be positive.')
    if (!request.title?.trim()) throw new AppError('Title is required.')

    const status = request.status ?? TransactionStatus.confirmed
    const isSharedExpense = request.isSharedExpense ?? true
    const allocations = request.allocations ?? []

    if (
      request.transactionType === TransactionType.expense &&
      isSharedExpense &&
      status === TransactionStatus.confirmed
    ) {
      validateAllocationInputs(request.amount, allocations)
    }

    const created = await tx.financialTransaction.create({
      data: {
        financialMonthId: request.financialMonthId,
        transactionType: request.transactionType,
        status,
        amount: request.amount,
        currencyCode: request.currencyCode,
        paidByStakeholderId: request.paidByStakeholderId ?? null,
        beneficiaryStakeholderId: request.beneficiaryStakeholderId ?? null,
        createdBy: userId,
        transactionDate: request.transactionDate ? new Date(request.transactionDate) : new Date(),
        title: request.title.trim(),
        description: request.description ?? null,
        category: request.category ?? null,
        externalReference: request.externalReference ?? null,
        isSharedExpense,
      },
    })

    if (
      request.transactionType === TransactionType.expense &&
      isSharedExpense &&
      allocations.length > 0
    ) {
      await tx.expenseAllocation.createMany({
        data: buildAllocations(created.id, allocations),
      })
    }

    const transaction = created

    await writeAuditLog({
      actorProfileId: userId,
      action: 'insert',
      entityType: 'transactions',
      entityId: transaction.id,
      newValues: snapshotTransaction(transaction),
    }, tx)

    return serializeTransaction(transaction)
  }, { isolationLevel: 'Serializable' })
}

export async function updateTransaction(
  id: string,
  request: {
    status?: TransactionStatus
    amount?: number
    currencyCode?: string
    paidByStakeholderId?: string | null
    beneficiaryStakeholderId?: string | null
    transactionDate?: string
    title?: string
    description?: string | null
    category?: string | null
    externalReference?: string | null
    isSharedExpense?: boolean
    allocations?: AllocationInput[]
  },
  userId: string,
) {
  return prisma.$transaction(async (tx) => {
    const transaction = await tx.financialTransaction.findFirst({
      where: { id, deletedAt: null },
      include: { allocations: true },
    })
    if (!transaction) return null

    await ensureCanModify(transaction, userId)

    const month = await tx.financialMonth.findUnique({ where: { id: transaction.financialMonthId } })
    if (!month) throw new AppError('Financial month not found.', 404)
    ensureMonthOpen(month)

    const oldSnapshot = snapshotTransaction(transaction)

    if (request.currencyCode) ensureSupportedCurrency(request.currencyCode)

    const nextAmount = request.amount ?? Number(transaction.amount)
    if (!Number.isFinite(nextAmount) || nextAmount <= 0) throw new AppError('Amount must be positive.')
    const nextTransaction = {
      ...transaction,
      amount: new Prisma.Decimal(nextAmount),
      status: request.status ?? transaction.status,
      isSharedExpense: request.isSharedExpense ?? transaction.isSharedExpense,
    }
    if (nextTransaction.transactionType === TransactionType.expense && nextTransaction.isSharedExpense) {
      if (request.allocations?.length) {
        validateAllocationInputs(nextAmount, request.allocations)
      } else if (request.allocations === undefined && !validateExpenseAllocations(nextTransaction, transaction.allocations)) {
        throw new AppError('Expense allocations must total 100 percent and equal the expense amount.')
      }
    }

    const result = await tx.financialTransaction.update({
      where: { id },
      data: {
        ...(request.status !== undefined ? { status: request.status } : {}),
        ...(request.amount !== undefined ? { amount: request.amount } : {}),
        ...(request.currencyCode ? { currencyCode: request.currencyCode } : {}),
        ...(request.paidByStakeholderId !== undefined
          ? { paidByStakeholderId: request.paidByStakeholderId }
          : {}),
        ...(request.beneficiaryStakeholderId !== undefined
          ? { beneficiaryStakeholderId: request.beneficiaryStakeholderId }
          : {}),
        ...(request.transactionDate ? { transactionDate: new Date(request.transactionDate) } : {}),
        ...(request.title?.trim() ? { title: request.title.trim() } : {}),
        ...(request.description !== undefined ? { description: request.description } : {}),
        ...(request.category !== undefined ? { category: request.category } : {}),
        ...(request.externalReference !== undefined
          ? { externalReference: request.externalReference }
          : {}),
        ...(request.isSharedExpense !== undefined ? { isSharedExpense: request.isSharedExpense } : {}),
      },
    })

    if (request.allocations !== undefined || !result.isSharedExpense) {
      await tx.expenseAllocation.deleteMany({ where: { transactionId: id } })
      if (result.transactionType === TransactionType.expense && result.isSharedExpense && request.allocations?.length) {
        await tx.expenseAllocation.createMany({
          data: buildAllocations(id, request.allocations),
        })
      }
    }

    await writeAuditLog({
      actorProfileId: userId,
      action: 'update',
      entityType: 'transactions',
      entityId: id,
      oldValues: oldSnapshot,
      newValues: snapshotTransaction(result),
    }, tx)

    return serializeTransaction(result)
  }, { isolationLevel: 'Serializable' })
}

export async function softDeleteTransaction(id: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const transaction = await tx.financialTransaction.findFirst({
      where: { id, deletedAt: null },
    })
    if (!transaction) return false

    await ensureCanModify(transaction, userId)

    const month = await tx.financialMonth.findUnique({ where: { id: transaction.financialMonthId } })
    if (!month) throw new AppError('Financial month not found.', 404)
    ensureMonthOpen(month)

    const oldSnapshot = snapshotTransaction(transaction)

    await tx.financialTransaction.update({
      where: { id },
      data: { deletedAt: new Date() },
    })

    await writeAuditLog({
      actorProfileId: userId,
      action: 'delete',
      entityType: 'transactions',
      entityId: id,
      oldValues: oldSnapshot,
    }, tx)

    return true
  }, { isolationLevel: 'Serializable' })
}

export async function getConfirmedByMonth(monthId: string, db: Prisma.TransactionClient = prisma) {
  return db.financialTransaction.findMany({
    where: {
      financialMonthId: monthId,
      status: TransactionStatus.confirmed,
      deletedAt: null,
    },
    include: { allocations: true },
  })
}
