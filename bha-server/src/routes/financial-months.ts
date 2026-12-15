import { Router } from 'express'
import { isCofounder } from '../domain/roles'
import { AppError } from '../domain/errors'
import { createFinancialMonth, getAllFinancialMonths, getOrCreateCurrentFinancialMonth, getFinancialMonthById } from '../services/financialMonth'
import { currentUser, jsonBody, routeId } from './request'

const router = Router()

router.get('/financial-months', async (_req, res) => res.json(await getAllFinancialMonths()))

router.post('/financial-months/current', async (_req, res) => {
  if (!isCofounder(currentUser(res).role)) throw new AppError('Cofounder role required.', 403)
  return res.json(await getOrCreateCurrentFinancialMonth())
})

router.post('/financial-months', async (req, res) => {
  const user = currentUser(res)
  if (!isCofounder(user.role)) throw new AppError('Cofounder role required.', 403)

  const body = jsonBody(req)
  const month = await createFinancialMonth(Number(body.year), Number(body.month))
  return res.status(201).json(month)
})

router.get('/financial-months/:id', async (req, res) => {
  const id = routeId(req, 'id')
  const month = await getFinancialMonthById(id)
  if (!month) throw new AppError('Financial month not found.', 404)
  return res.json(month)
})

export default router
