import { AppRole } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { AppError } from '../domain/errors'
import { prisma } from '../repositories/database'
import { writeAuditLog } from './audit'
import { serializeProfile } from '../repositories/serializers'

const passwordSchema = z
  .string()
  .min(6)
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[^a-zA-Z0-9]/, 'Password must contain a non-alphanumeric character')
  .refine(password => Buffer.byteLength(password) <= 72, 'Password exceeds 72 bytes')

export const createAccountSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: passwordSchema,
  role: z.literal(AppRole.member).default(AppRole.member),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
})

async function ensureAdmin(actorId: string) {
  const profile = await prisma.profile.findUnique({ where: { id: actorId } })
  if (!profile || profile.role !== AppRole.admin) {
    throw new AppError('Admin role required.', 403)
  }
}

export async function createAccount(
  actorId: string,
  input: z.infer<typeof createAccountSchema>,
) {
  await ensureAdmin(actorId)

  const email = input.email.toLowerCase().trim()
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new AppError('Email is already registered.')

  const passwordHash = await bcrypt.hash(input.password, 12)
  const userId = crypto.randomUUID()

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        id: userId,
        email,
        passwordHash,
      },
    })

    await tx.profile.create({
      data: {
        id: userId,
        fullName: input.fullName.trim(),
        role: input.role,
      },
    })

    await writeAuditLog({ actorProfileId: actorId, action: 'insert', entityType: 'account', entityId: userId }, tx)
    return created
  })

  const profile = await prisma.profile.findUniqueOrThrow({ where: { id: user.id }, include: { user: true } })
  return { userId: user.id, email: user.email, profile: serializeProfile(profile) }
}

export async function changePassword(
  userId: string,
  input: z.infer<typeof changePasswordSchema>,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new AppError('User not found.', 404)

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash)
  if (!valid) throw new AppError('Current password is incorrect.')

  const passwordHash = await bcrypt.hash(input.newPassword, 12)
  await prisma.$transaction(async tx => {
    const updated = await tx.user.updateMany({ where: { id: userId, passwordHash: user.passwordHash }, data: { passwordHash } })
    if (!updated.count) throw new AppError('Password changed concurrently. Sign in again.', 409)
    await tx.portalSession.deleteMany({ where: { userId } })
  })
}
