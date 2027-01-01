import { z } from 'zod'
import { prisma } from '../repositories/database'
import { writeAuditLog } from '../services/audit'
import { Router } from 'express'
import { AppError } from '../domain/errors'
import { changePassword, changePasswordSchema, createAccount, createAccountSchema } from '../services/auth'
import { isAdmin } from '../domain/roles'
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
  if (!isAdmin(user.role)) throw new AppError('Admin role required.', 403)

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

router.put('/auth/admin', async (req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role)) throw new AppError('Admin role required.', 403)
  const { profileId } = z.object({ profileId: z.string().uuid() }).parse(req.body)
  if (profileId === user.id) throw new AppError('Choose another active account.')
  await prisma.$transaction(async tx => {
    const target = await tx.profile.findUnique({ where: { id: profileId }, include: { user: true } })
    if (!target?.user.isActive) throw new AppError('Choose an active account.')
    const previous = await tx.profile.updateMany({ where: { id: user.id, role: 'admin' }, data: { role: 'member' } })
    if (!previous.count) throw new AppError('Admin access has already changed.', 409)
    await tx.profile.update({ where: { id: profileId }, data: { role: 'admin' } })
    await tx.portalSession.deleteMany({ where: { userId: { in: [user.id, profileId] } } })
    await writeAuditLog({ actorProfileId: user.id, entityType: 'account', action: 'update', entityId: profileId,
      oldValues: { adminId: user.id }, newValues: { adminId: profileId } }, tx)
  }, { isolationLevel: 'Serializable' })
  res.sendStatus(204)
})

router.put('/auth/account-status', async (req, res) => {
  const user = currentUser(res)
  if (!isAdmin(user.role)) throw new AppError('Admin role required.', 403)
  const { profileId, active } = z.object({ profileId: z.string().uuid(), active: z.boolean() }).parse(req.body)
  await prisma.$transaction(async tx => {
    const target = await tx.profile.findUniqueOrThrow({ where: { id: profileId }, include: { user: true } })
    if (!active && target.role === 'admin') throw new AppError('Transfer admin access before disabling this account.', 409)
    await tx.user.update({ where: { id: profileId }, data: { isActive: active } })
    if (!active) await tx.portalSession.deleteMany({ where: { userId: profileId } })
    await writeAuditLog({ actorProfileId: user.id, entityType: 'account', action: 'update', entityId: profileId,
      oldValues: { active: target.user.isActive }, newValues: { active } }, tx)
  }, { isolationLevel: 'Serializable' })
  res.sendStatus(204)
})

export default router
