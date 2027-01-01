import { randomBytes } from 'node:crypto'
import type { SessionUser } from 'bha-shared'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { AppError } from '../domain/errors'
import { findAccount, loadSession, purgeExpiredSessions, storeSession } from '../repositories/sessions'

export const sessionDuration = 8 * 60 * 60 * 1000
const credentials = z.object({
  email: z.string().trim().email().max(254).transform(email => email.toLowerCase()),
  password: z.string().min(1).max(128),
})
const placeholderHash = bcrypt.hash(randomBytes(32).toString('hex'), 12)

function sessionUser(account: {
  id: string
  email: string
  profile: { fullName: string | null; role: SessionUser['role']; stakeholder?: { id: string } | null }
}): SessionUser {
  return { id: account.id, email: account.email, name: account.profile.fullName ?? account.email, role: account.profile.role, hasFinanceAccess: account.profile.role === "admin" || Boolean(account.profile.stakeholder) }
}

export async function signIn(input: unknown) {
  const { email, password } = credentials.parse(input)
  const account = await findAccount(email)
  const valid = await bcrypt.compare(password, account?.passwordHash ?? await placeholderHash)
  if (!valid || !account?.isActive || !account.profile) {
    throw new AppError('Invalid email or password.', 401)
  }

  const token = randomBytes(32).toString('hex')
  await purgeExpiredSessions()
  await storeSession(token, account.id, new Date(Date.now() + sessionDuration))
  return { token, user: sessionUser({ ...account, profile: account.profile }) }
}

export async function resolveSession(token: string | undefined) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null
  const account = (await loadSession(token))?.user
  return account?.profile ? sessionUser({ ...account, profile: account.profile }) : null
}
