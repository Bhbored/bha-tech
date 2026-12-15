import { Router } from 'express'
import { AppError } from '../domain/errors'
import { changePassword, changePasswordSchema, createAccount, createAccountSchema } from '../services/auth'
import { isCofounder } from '../domain/roles'
import { currentUser, jsonBody } from './request'

const router = Router()

router.post('/auth/change-password', async (req, res) => {
  const user = currentUser(res)

  const body = jsonBody(req)
  const parsed = changePasswordSchema.safeParse({
    currentPassword: body.currentPassword ?? body.current_password,
    newPassword: body.newPassword ?? body.new_password,
  })
  if (!parsed.success) {
    return res.status(400).json(
      { success: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' })
  }

  await changePassword(user.id, parsed.data)
  return res.json({ message: 'Password changed successfully.' })
})

router.post('/auth/register', async (req, res) => {
  const user = currentUser(res)
  if (!isCofounder(user.role)) throw new AppError('Cofounder role required.', 403)

  const body = jsonBody(req)
  const parsed = createAccountSchema.safeParse({
    fullName: body.fullName ?? body.full_name,
    email: body.email,
    password: body.password,
    role: body.role,
  })
  if (!parsed.success) {
    return res.status(400).json(
      { success: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' })
  }

  const result = await createAccount(user.id, parsed.data)
  return res.status(201).json({ success: true, ...result })
})

export default router
