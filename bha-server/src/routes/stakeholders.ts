import { Router } from 'express'
import { z } from 'zod'
import { isAdmin } from '../domain/roles'
import { AppError } from '../domain/errors'
import { createStakeholder, getStakeholderIdForUser, getActiveStakeholders, getAllStakeholders, getStakeholderById, splitStakeholderShares, softDeleteStakeholder, updateStakeholder } from '../services/stakeholder'
import { getStakeholderLedger } from '../services/monthlyClosing'
import { currentUser, jsonBody, routeId, searchParams } from './request'

const router = Router()

router.get('/stakeholders', async (req, res) => {
  const includeInactive = searchParams(req).get('includeInactive') === 'true'
  const stakeholders = includeInactive ? await getAllStakeholders() : await getActiveStakeholders()
  const user = currentUser(res)
  const ownId = await getStakeholderIdForUser(user.id)
  return res.json(isAdmin(user.role) ? stakeholders : stakeholders.filter(row => row.id === ownId))
})

router.post('/stakeholders', async (req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role)) throw new AppError('Admin role required.', 403)

  const body = jsonBody(req)
  const stakeholder = await createStakeholder(
    {
      profileId: body.profileId ?? body.profile_id,
      displayName: body.displayName ?? body.display_name,
      ownershipPercentage: Number(body.ownershipPercentage ?? body.ownership_percentage),
      expenseSharePercentage: Number(body.expenseSharePercentage ?? body.expense_share_percentage),
      joinedOn: body.joinedOn ?? body.joined_on,
      notes: body.notes,
    },
    user.id,
  )
  return res.status(201).json(stakeholder)
})

router.get('/stakeholders/:id', async (req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role) && await getStakeholderIdForUser(user.id) !== routeId(req, 'id')) throw new AppError('Stakeholder access required.', 403)
  const id = routeId(req, 'id')
  const stakeholder = await getStakeholderById(id)
  if (!stakeholder) throw new AppError('Stakeholder not found.', 404)
  return res.json(stakeholder)
})

router.put('/stakeholders/:id', async (req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role)) throw new AppError('Admin role required.', 403)

  const id = routeId(req, 'id')
  const body = jsonBody(req)
  if ((body.id ?? body.Id) && (body.id ?? body.Id) !== id) {
    throw new AppError('Route id must match body id.')
  }

  const stakeholder = await updateStakeholder(
    {
      id,
      profileId: z.string().uuid().nullable().optional().parse(body.profile_id),
      displayName: body.displayName ?? body.display_name,
      ownershipPercentage: Number(body.ownershipPercentage ?? body.ownership_percentage),
      expenseSharePercentage: Number(body.expenseSharePercentage ?? body.expense_share_percentage),
      leftOn: body.leftOn ?? body.left_on,
      isActive: body.isActive ?? body.is_active ?? true,
      notes: body.notes,
    },
    user.id,
  )
  if (!stakeholder) throw new AppError('Stakeholder not found.', 404)
  return res.json(stakeholder)
})

router.delete('/stakeholders/:id', async (req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role)) throw new AppError('Admin role required.', 403)

  const id = routeId(req, 'id')
  const stakeholder = await softDeleteStakeholder(id, user.id)
  if (!stakeholder) throw new AppError('Stakeholder not found.', 404)
  return res.json(stakeholder)
})

router.get('/stakeholders/:id/ledger', async (req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role) && await getStakeholderIdForUser(user.id) !== routeId(req, 'id')) throw new AppError('Stakeholder access required.', 403)
  const id = routeId(req, 'id')
  const ledger = await getStakeholderLedger(id)
  if (!ledger) throw new AppError('Stakeholder not found.', 404)
  return res.json(ledger)
})

router.post('/stakeholders/split-equally', async (_req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role)) throw new AppError('Admin role required.', 403)
  return res.json(await splitStakeholderShares(user.id))
})

export default router
