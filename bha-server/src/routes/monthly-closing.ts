import type { CloseMonthResponse } from 'bha-shared'
import { getStakeholderIdForUser } from '../services/stakeholder'
import { Router } from 'express'
import { z } from 'zod'
import { getCurrentUserBalances, getBalancesByMonth, closeMonth, getMonthlyPreview, reopenMonth } from '../services/monthlyClosing'
import { currentUser, jsonBody, requireFinanceAccess, routeId } from './request'

const router = Router()

router.get('/monthly-closing/balances/me', async (_req, res) => {
  const user = currentUser(res)
  return res.json(await getCurrentUserBalances(user.id))
})

router.get('/monthly-closing/:monthId/balances', async (req, res) => {
  const monthId = routeId(req, 'monthId')
  const user = currentUser(res)
  const rows = await getBalancesByMonth(monthId)
  const ownId = await getStakeholderIdForUser(user.id)
  return res.json(user.role === 'admin' ? rows : rows.filter(row => row.stakeholder_id === ownId))
})

router.post('/monthly-closing/:monthId/close', async (req, res) => {
  const user = currentUser(res)
  const monthId = routeId(req, 'monthId')
  const body = jsonBody(req)
  const notes = z.string().nullish().parse(body.notes)
  const closingId = await closeMonth(monthId, notes, user.id)
  return res.json({ closing_id: closingId } satisfies CloseMonthResponse)
})

router.get('/monthly-closing/:monthId/preview', async (req, res) => {
  const user = currentUser(res)
  await requireFinanceAccess(user)
  const monthId = routeId(req, 'monthId')
  return res.json(await getMonthlyPreview(monthId))
})

router.post('/monthly-closing/:monthId/reopen', async (req, res) => {
  const user = currentUser(res)
  const monthId = routeId(req, 'monthId')
  const body = jsonBody(req)
  const reason = z.string().trim().min(1, 'Reopening reason is required.').parse(body.reason)
  await reopenMonth(monthId, reason, user.id)
  return res.sendStatus(204)
})

export default router
