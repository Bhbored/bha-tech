import { Router } from 'express'
import { buildPaginatedResponse, normalizePagination } from 'bha-shared'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { AppError } from '../domain/errors'
import { prisma } from '../repositories/database'
import { writeAuditLog } from '../services/audit'
import { currentUser, routeId } from './request'

const router = Router()
const uuid = z.string().uuid()
const label = z.string().trim().min(1).max(200)
const optionalText = z.string().trim().max(2000).optional()
const date = z.string().date().transform(value => new Date(value))
const cents = z.number().int().positive().max(99999999999999)
const dollars = (value: number) => new Prisma.Decimal(value).div(100)
const sum = (rows: { amount: Prisma.Decimal }[]) =>
  rows.reduce((total, row) => total + row.amount.mul(100).toNumber(), 0)

function admin(user: ReturnType<typeof currentUser>) {
  if (user.role !== 'admin') throw new AppError('Admin role required.', 403)
}

async function access(user: ReturnType<typeof currentUser>, projectId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) throw new AppError('Project not found.', 404)
  const membership = await prisma.projectMember.findUnique({
    where: { projectId_profileId: { projectId, profileId: user.id } },
  })
  const stakeholder = await prisma.stakeholder.findUnique({ where: { profileId: user.id } })
  const isAdmin = user.role === 'admin'
  if (!isAdmin && !stakeholder && !membership) throw new AppError('Project access required.', 403)
  return {
    project,
    finance: isAdmin || Boolean(stakeholder),
    customers: isAdmin || membership?.role === 'customer_support',
  }
}

function audit(db: Prisma.TransactionClient, actorProfileId: string, projectId: string,
  entityType: string, entityId: string, action = 'insert', operationId = crypto.randomUUID()) {
  return writeAuditLog({ actorProfileId, projectId, entityType, entityId, action, operationId }, db)
}

router.get('/projects', async (_req, res) => {
  const user = currentUser(res)
  const stakeholder = await prisma.stakeholder.findUnique({ where: { profileId: user.id } })
  res.json(await prisma.project.findMany({
    where: user.role === 'admin' || stakeholder ? {} : { members: { some: { profileId: user.id } } },
    orderBy: [{ archived: 'asc' }, { name: 'asc' }],
  }))
})

const projectInput = z.object({
  name: label,
  dashboardUrl: z.string().url().refine(value => /^https?:\/\//i.test(value)).nullable().optional(),
  archived: z.boolean().optional(),
})

router.post('/projects', async (req, res) => {
  const user = currentUser(res)
  admin(user)
  const data = projectInput.parse(req.body)
  res.status(201).json(await prisma.$transaction(async tx => {
    const project = await tx.project.create({ data })
    await audit(tx, user.id, project.id, 'project', project.id)
    return project
  }))
})

router.patch('/projects/:id', async (req, res) => {
  const user = currentUser(res)
  admin(user)
  const id = uuid.parse(routeId(req, 'id'))
  const data = projectInput.partial().parse(req.body)
  res.json(await prisma.$transaction(async tx => {
    const project = await tx.project.update({ where: { id }, data })
    await audit(tx, user.id, id, 'project', id, 'update')
    return project
  }))
})

router.put('/projects/:id/members/:profileId', async (req, res) => {
  const user = currentUser(res)
  admin(user)
  const projectId = uuid.parse(routeId(req, 'id'))
  const profileId = uuid.parse(routeId(req, 'profileId'))
  const { role, remove } = z.object({
    role: z.enum(['developer', 'customer_support']).nullable().default(null),
    remove: z.boolean().default(false),
  }).parse(req.body)
  await prisma.$transaction(async tx => {
    const where = { projectId_profileId: { projectId, profileId } }
    if (remove) await tx.projectMember.delete({ where })
    else await tx.projectMember.upsert({ where, create: { projectId, profileId, role }, update: { role } })
    await audit(tx, user.id, projectId, 'project_member', profileId, remove ? 'delete' : 'update')
  })
  res.sendStatus(204)
})

router.get('/projects/:id/overhead', async (req, res) => {
  admin(currentUser(res))
  const projectId = routeId(req, 'id')
  const page = z.coerce.number().int().min(1).max(100000).default(1).parse(req.query.page)
  const { currentPage, pageSize, skip } = normalizePagination({ page, pageSize: 20 })
  const where: Prisma.FinancialTransactionWhereInput = {
    projectId: null, transactionType: 'expense', status: 'confirmed', deletedAt: null,
    financialMonth: { status: 'open' },
  }
  const [entries, count] = await prisma.$transaction([
    prisma.financialTransaction.findMany({
      where, orderBy: [{ transactionDate: 'desc' }, { id: 'desc' }], skip, take: pageSize,
      select: { id: true, title: true, transactionDate: true, amount: true,
        overheadShares: { where: { projectId }, select: { amount: true } } },
    }),
    prisma.financialTransaction.count({ where }),
  ])
  res.json(buildPaginatedResponse(entries.map(({ overheadShares, amount, ...entry }) => ({
    ...entry, amountCents: amount.mul(100).toNumber(), allocatedCents: sum(overheadShares),
  })), count, currentPage, pageSize))
})

router.get('/projects/:id', async (req, res) => {
  const user = currentUser(res)
  const id = uuid.parse(routeId(req, 'id'))
  const permission = await access(user, id)
  const isAdmin = user.role === 'admin'
  const [members, customers, entries, overhead, invoices] = await Promise.all([
    prisma.projectMember.findMany({
      where: { projectId: id },
      select: { profileId: true, role: true, profile: { select: { fullName: true } } },
      orderBy: { profile: { fullName: 'asc' } },
    }),
    permission.customers ? prisma.projectCustomer.findMany({
      where: { projectId: id }, include: { customer: true }, orderBy: { customer: { name: 'asc' } },
    }) : [],
    permission.finance ? prisma.financialTransaction.findMany({
      where: { projectId: id, status: { in: isAdmin ? ['confirmed', 'cancelled'] : ['confirmed'] }, deletedAt: null },
      orderBy: [{ transactionDate: 'desc' }, { id: 'desc' }],
      include: {
        beneficiaryStakeholder: { select: { displayName: true } },
        paidByStakeholder: { select: { displayName: true } },
        allocations: { include: { stakeholder: { select: { displayName: true } } } },
      },
    }) : [],
    permission.finance ? prisma.projectOverhead.findMany({
      where: { projectId: id, transaction: { status: 'confirmed', deletedAt: null } },
      include: { transaction: { select: { title: true, transactionDate: true, financialMonth: { select: { status: true } } } } },
      orderBy: [{ transaction: { transactionDate: 'desc' } }, { transactionId: 'desc' }],
    }) : [],
    permission.finance ? prisma.invoice.findMany({
      where: { projectCustomer: { projectId: id } },
      include: { payments: { where: { deletedAt: null, status: 'confirmed' } },
        projectCustomer: { select: { customer: { select: { name: true } } } } },
      orderBy: { dueDate: 'asc' },
    }) : [],
  ])
  const today = new Date().toISOString().slice(0, 10)
  const invoiceRows = invoices.map(invoice => {
    const outstandingCents = invoice.total.mul(100).toNumber() - sum(invoice.payments)
    return { ...invoice, customerName: invoice.projectCustomer.customer.name, outstandingCents, overdue: outstandingCents > 0 && invoice.dueDate.toISOString().slice(0, 10) < today }
  })
  const confirmedEntries = entries.filter(entry => entry.status === 'confirmed')
  const paidByApproval = new Map<string, number>()
  for (const entry of confirmedEntries) {
    if (entry.transactionType === 'project_payout' && entry.distributionId) {
      paidByApproval.set(entry.distributionId, (paidByApproval.get(entry.distributionId) ?? 0) + entry.amount.mul(100).toNumber())
    }
  }
  const approvals = confirmedEntries.filter(entry => entry.transactionType === 'project_distribution').map(entry => ({
    id: entry.id, title: entry.title, beneficiaryName: entry.beneficiaryStakeholder?.displayName ?? 'Unknown stakeholder',
    remainingCents: entry.amount.mul(100).toNumber() - (paidByApproval.get(entry.id) ?? 0),
  })).filter(entry => entry.remainingCents > 0)
  const total = (type: string) => sum(confirmedEntries.filter(entry => entry.transactionType === type))
  res.json({
    ...permission.project, members, customers,
    canManageCustomers: permission.customers && !permission.project.archived,
    invoices: isAdmin ? invoiceRows : [],
    entries: isAdmin ? entries : [],
    approvals: isAdmin ? approvals : [],
    overhead: isAdmin ? overhead : [],
    summary: permission.finance ? {
      revenue: total('income'), directCosts: total('expense'), overhead: sum(overhead),
      funding: total('capital_contribution'), fundingRepaid: total('funding_repayment'),
      approved: total('project_distribution'), paid: total('project_payout'),
      outstanding: invoiceRows.reduce((amount, invoice) => amount + invoice.outstandingCents, 0),
    } : null,
  })
})

const customerInput = z.object({
  name: label,
  customerId: uuid.optional(),
  contactEmail: z.string().email().nullable().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
  notes: optionalText,
  sourceReference: z.string().trim().max(2000).nullable().optional(),
})

router.post('/projects/:id/customers', async (req, res) => {
  const user = currentUser(res)
  const projectId = uuid.parse(routeId(req, 'id'))
  const permission = await access(user, projectId)
  if (!permission.customers || permission.project.archived) throw new AppError('Customer edits are unavailable.', 403)
  const { name, customerId, ...details } = customerInput.parse(req.body)
  if (customerId) admin(user)
  res.status(201).json(await prisma.$transaction(async tx => {
    const id = customerId ?? (await tx.customer.create({ data: { name } })).id
    const record = await tx.projectCustomer.create({ data: { projectId, customerId: id, ...details, sourceReference: details.sourceReference || null } })
    await audit(tx, user.id, projectId, 'project_customer', record.id)
    return record
  }))
})

router.patch('/projects/:id/customers/:customerId', async (req, res) => {
  const user = currentUser(res)
  const projectId = uuid.parse(routeId(req, 'id'))
  const id = uuid.parse(routeId(req, 'customerId'))
  const permission = await access(user, projectId)
  if (!permission.customers || permission.project.archived) throw new AppError('Customer edits are unavailable.', 403)
  const { name, ...data } = customerInput.omit({ customerId: true }).partial().parse(req.body)
  if (name !== undefined) admin(user)
  res.json(await prisma.$transaction(async tx => {
    const record = await tx.projectCustomer.update({ where: { id, projectId }, data })
    if (name !== undefined) await tx.customer.update({ where: { id: record.customerId }, data: { name } })
    await audit(tx, user.id, projectId, 'project_customer', id, 'update')
    return record
  }))
})

router.get('/customers', async (_req, res) => {
  admin(currentUser(res))
  res.json(await prisma.customer.findMany({ orderBy: { name: 'asc' } }))
})

async function writableProject(tx: Prisma.TransactionClient, projectId: string) {
  const project = await tx.project.findUniqueOrThrow({ where: { id: projectId } })
  if (project.archived) throw new AppError('This project is archived.', 409)
}

async function postingMonth(tx: Prisma.TransactionClient, transactionDate: Date) {
  const month = await tx.financialMonth.findUnique({
    where: { year_month: { year: transactionDate.getUTCFullYear(), month: transactionDate.getUTCMonth() + 1 } },
  })
  if (!month || month.status !== 'open') throw new AppError('Open a financial month for the transaction date first.', 409)
  return month.id
}

router.post('/projects/:id/invoices', async (req, res) => {
  const user = currentUser(res)
  admin(user)
  const id = uuid.parse(routeId(req, 'id'))
  const { totalCents, ...data } = z.object({
    projectCustomerId: uuid, number: label, issueDate: date, dueDate: date,
    totalCents: cents, sourceReference: optionalText,
  }).parse(req.body)
  if (data.dueDate < data.issueDate) throw new AppError('Due date must be on or after the issue date.')
  res.status(201).json(await prisma.$transaction(async tx => {
    await writableProject(tx, id)
    await tx.projectCustomer.findUniqueOrThrow({ where: { id: data.projectCustomerId, projectId: id } })
    const invoice = await tx.invoice.create({ data: { ...data, total: dollars(totalCents) } })
    await audit(tx, user.id, id, 'invoice', invoice.id)
    return invoice
  }))
})

router.post('/projects/:id/entries', async (req, res) => {
  const user = currentUser(res)
  admin(user)
  const projectId = uuid.parse(routeId(req, 'id'))
  const input = z.object({
    kind: z.enum(['income', 'expense', 'capital_contribution', 'funding_repayment', 'project_distribution', 'project_payout', 'reimbursement']),
    amountCents: cents,
    transactionDate: date,
    title: label,
    notes: optionalText,
    sourceReference: optionalText,
    stakeholderId: uuid.optional(),
    invoiceId: uuid.optional(),
    distributionId: uuid.optional(),
    allocations: z.array(z.object({ stakeholderId: uuid, amountCents: cents })).max(100).default([]),
  }).parse(req.body)
  res.status(201).json(await prisma.$transaction(async tx => {
    await writableProject(tx, projectId)
    const financialMonthId = await postingMonth(tx, input.transactionDate)
    if (input.kind !== 'income' && input.invoiceId) throw new AppError('Only receipts can be linked to an invoice.')
    if (input.kind !== 'expense' && input.allocations.length) throw new AppError('Only expenses can have cost allocations.')
    if (input.kind !== 'project_payout' && input.distributionId) throw new AppError('Only payouts can reference a distribution.')
    if (!['income', 'expense'].includes(input.kind) && !input.stakeholderId && input.kind !== 'project_payout') {
      throw new AppError('Select a stakeholder for this entry.')
    }
    if (input.allocations.reduce((total, allocation) => total + allocation.amountCents, 0) > input.amountCents) {
      throw new AppError('Cost allocations exceed the expense.')
    }
    if (input.invoiceId) {
      const invoice = await tx.invoice.findUniqueOrThrow({
        where: { id: input.invoiceId, projectCustomer: { projectId } },
        include: { payments: { where: { status: 'confirmed', deletedAt: null } } },
      })
      if (input.transactionDate < invoice.issueDate) throw new AppError('Payment date precedes the invoice.')
      if (sum(invoice.payments) + input.amountCents > invoice.total.mul(100).toNumber()) {
        throw new AppError('Payment exceeds the remaining invoice balance.', 409)
      }
    }
    let stakeholderId = input.stakeholderId
    if (input.kind === 'project_payout') {
      const approvedId = uuid.parse(input.distributionId)
      const approved = await tx.financialTransaction.findUniqueOrThrow({
        where: { id: approvedId, projectId, transactionType: 'project_distribution', status: 'confirmed', deletedAt: null },
        include: { payouts: { where: { status: 'confirmed', deletedAt: null } } },
      })
      if (input.transactionDate < approved.transactionDate) throw new AppError('Payout date precedes the approval.')
      if (sum(approved.payouts) + input.amountCents > approved.amount.mul(100).toNumber()) {
        throw new AppError('Payout exceeds the approved amount remaining.', 409)
      }
      stakeholderId = approved.beneficiaryStakeholderId ?? undefined
    }
    const entry = await tx.financialTransaction.create({ data: {
      projectId, financialMonthId, invoiceId: input.invoiceId, distributionId: input.distributionId,
      transactionType: input.kind, transactionDate: input.transactionDate,
      amount: dollars(input.amountCents), currencyCode: 'USD', title: input.title,
      description: input.notes, externalReference: input.sourceReference || null, createdBy: user.id,
      paidByStakeholderId: input.kind === 'expense' ? stakeholderId : undefined,
      beneficiaryStakeholderId: input.kind !== 'expense' ? stakeholderId : undefined,
      isSharedExpense: input.allocations.length > 0,
      allocations: { create: input.allocations.map(allocation => ({
        stakeholderId: allocation.stakeholderId,
        allocatedAmount: dollars(allocation.amountCents),
        allocationPercentage: new Prisma.Decimal(allocation.amountCents).mul(100).div(input.amountCents).toDecimalPlaces(4),
      })) },
    } })
    const operationId = crypto.randomUUID()
    await audit(tx, user.id, projectId, 'transactions', entry.id, 'insert', operationId)
    if (input.invoiceId) await audit(tx, user.id, projectId, 'invoice', input.invoiceId, 'update', operationId)
    if (input.distributionId) await audit(tx, user.id, projectId, 'transactions', input.distributionId, 'update', operationId)
    return entry
  }, { isolationLevel: 'Serializable' }))
})

router.post('/projects/:id/entries/:entryId/reverse', async (req, res) => {
  const user = currentUser(res)
  admin(user)
  const projectId = uuid.parse(routeId(req, 'id'))
  const id = uuid.parse(routeId(req, 'entryId'))
  const { reason } = z.object({ reason: label }).parse(req.body)
  await prisma.$transaction(async tx => {
    const entry = await tx.financialTransaction.findUniqueOrThrow({
      where: { id, projectId, deletedAt: null, status: 'confirmed' },
      include: { payouts: { where: { deletedAt: null, status: 'confirmed' } } },
    })
    await postingMonth(tx, entry.transactionDate)
    if (entry.payouts.length) throw new AppError('Reverse the payouts first.', 409)
    await tx.financialTransaction.update({ where: { id }, data: { status: 'cancelled' } })
    await writeAuditLog({ actorProfileId: user.id, projectId, entityType: 'transactions', entityId: id,
      action: 'update', oldValues: { status: 'confirmed' }, newValues: { status: 'cancelled', reason } }, tx)
  }, { isolationLevel: 'Serializable' })
  res.sendStatus(204)
})

router.put('/projects/:id/overhead/:entryId', async (req, res) => {
  const user = currentUser(res)
  admin(user)
  const projectId = uuid.parse(routeId(req, 'id'))
  const transactionId = uuid.parse(routeId(req, 'entryId'))
  const { amountCents } = z.object({ amountCents: cents.or(z.literal(0)) }).parse(req.body)
  await prisma.$transaction(async tx => {
    await writableProject(tx, projectId)
    const entry = await tx.financialTransaction.findUniqueOrThrow({
      where: { id: transactionId, projectId: null, transactionType: 'expense', status: 'confirmed', deletedAt: null },
      include: { overheadShares: { where: { projectId: { not: projectId } } }, financialMonth: true },
    })
    if (entry.financialMonth.status !== 'open') throw new AppError('Reopen the financial month first.', 409)
    if (sum(entry.overheadShares) + amountCents > entry.amount.mul(100).toNumber()) {
      throw new AppError('Project allocations exceed the company expense.', 409)
    }
    const where = { transactionId_projectId: { transactionId, projectId } }
    if (amountCents === 0) await tx.projectOverhead.deleteMany({ where: { transactionId, projectId } })
    else await tx.projectOverhead.upsert({ where,
      update: { amount: dollars(amountCents) }, create: { transactionId, projectId, amount: dollars(amountCents) },
    })
    await audit(tx, user.id, projectId, 'transactions', transactionId, 'update')
  }, { isolationLevel: 'Serializable' })
  res.sendStatus(204)
})

export default router
