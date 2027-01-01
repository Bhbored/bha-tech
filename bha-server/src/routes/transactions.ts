import { Router } from 'express'
import { TransactionStatus, TransactionType } from '@prisma/client'
import { AppError } from '../domain/errors'
import { parsePaginationSearchParams } from 'bha-shared'
import { createTransaction, getFilteredTransactions, getTransactionById, softDeleteTransaction, updateTransaction } from '../services/transaction'
import { currentUser, jsonBody, routeId, searchParams } from './request'

const router = Router()

const TRANSACTION_TYPES = Object.values(TransactionType)
const projectOnlyTypes = new Set<string>(["project_distribution", "project_payout", "funding_repayment"])
const TRANSACTION_STATUSES = Object.values(TransactionStatus) as TransactionStatus[]

function parseOptionalEnum<T extends string>(
  value: string | null,
  allowed: readonly T[],
  label: string,
): T | undefined {
  if (!value) return undefined
  if (!(allowed as readonly string[]).includes(value)) {
    throw new AppError(`Invalid ${label}.`, 400)
  }
  return value as T
}

router.get('/transactions', async (req, res) => {
  const user = currentUser(res)

  const sp = searchParams(req)
  const pagination = parsePaginationSearchParams(sp)
  const result = await getFilteredTransactions(
    {
      financialMonthId: sp.get('financialMonthId') ?? sp.get('financial_month_id') ?? undefined,
      transactionType: parseOptionalEnum(
        sp.get('transactionType') ?? sp.get('transaction_type') ?? sp.get('type'),
        TRANSACTION_TYPES,
        'transaction type',
      ),
      stakeholderId: sp.get('stakeholderId') ?? sp.get('stakeholder_id') ?? undefined,
      currency: sp.get('currency') ?? undefined,
      category: sp.get('category') ?? undefined,
      dateFrom: sp.get('dateFrom') ?? sp.get('date_from') ?? undefined,
      dateTo: sp.get('dateTo') ?? sp.get('date_to') ?? undefined,
      status: parseOptionalEnum(sp.get('status'), TRANSACTION_STATUSES, 'transaction status'),
      search: sp.get('search') ?? undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    },
    user.id,
  )
  return res.json(result)
})

router.post('/transactions', async (req, res) => {
  const user = currentUser(res)

  const body = jsonBody(req)
  if (projectOnlyTypes.has(body.transactionType ?? body.transaction_type)) throw new AppError("Use project finance for this entry.")
  const allocations = (body.allocations ?? []).map(
    (a: Record<string, unknown>) => ({
      stakeholderId: String(a.stakeholderId ?? a.stakeholder_id),
      allocationPercentage: Number(a.allocationPercentage ?? a.allocation_percentage),
      allocatedAmount: Number(a.allocatedAmount ?? a.allocated_amount),
    }),
  )

  const transaction = await createTransaction(
    {
      financialMonthId: body.financialMonthId ?? body.financial_month_id,
      transactionType: body.transactionType ?? body.transaction_type,
      status: body.status,
      amount: Number(body.amount),
      currencyCode: body.currencyCode ?? body.currency_code ?? 'USD',
      paidByStakeholderId: body.paidByStakeholderId ?? body.paid_by_stakeholder_id,
      beneficiaryStakeholderId:
        body.beneficiaryStakeholderId ?? body.beneficiary_stakeholder_id,
      transactionDate: body.transactionDate ?? body.transaction_date,
      title: body.title,
      description: body.description,
      category: body.category,
      externalReference: body.externalReference ?? body.external_reference,
      isSharedExpense: body.isSharedExpense ?? body.is_shared_expense,
      allocations,
    },
    user.id,
  )
  return res.status(201).json(transaction)
})

router.get('/transactions/:id', async (req, res) => {
  const user = currentUser(res)
  const id = routeId(req, 'id')
  const result = await getTransactionById(id, user.id)
  if (!result.transaction) throw new AppError('Transaction not found.', 404)
  return res.json(result)
})

router.put('/transactions/:id', async (req, res) => {
  const user = currentUser(res)
  const id = routeId(req, 'id')
  const body = jsonBody(req)
  const allocations = body.allocations
    ? body.allocations.map((a: Record<string, unknown>) => ({
        stakeholderId: String(a.stakeholderId ?? a.stakeholder_id),
        allocationPercentage: Number(a.allocationPercentage ?? a.allocation_percentage),
        allocatedAmount: Number(a.allocatedAmount ?? a.allocated_amount),
      }))
    : undefined

  const transaction = await updateTransaction(
    id,
    {
      status: body.status,
      amount: body.amount !== undefined ? Number(body.amount) : undefined,
      currencyCode: body.currencyCode ?? body.currency_code,
      paidByStakeholderId: body.paidByStakeholderId ?? body.paid_by_stakeholder_id,
      beneficiaryStakeholderId:
        body.beneficiaryStakeholderId ?? body.beneficiary_stakeholder_id,
      transactionDate: body.transactionDate ?? body.transaction_date,
      title: body.title,
      description: body.description,
      category: body.category,
      externalReference: body.externalReference ?? body.external_reference,
      isSharedExpense: body.isSharedExpense ?? body.is_shared_expense,
      allocations,
    },
    user.id,
  )
  if (!transaction) throw new AppError('Transaction not found.', 404)
  return res.json(transaction)
})

router.delete('/transactions/:id', async (req, res) => {
  const user = currentUser(res)
  const id = routeId(req, 'id')
  const deleted = await softDeleteTransaction(id, user.id)
  if (!deleted) throw new AppError('Transaction not found.', 404)
  return res.sendStatus(204)
})

export default router
