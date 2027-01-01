import { createHash } from 'node:crypto'
import { prisma } from './database'

function digest(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export function findAccount(email: string) {
  return prisma.user.findUnique({ where: { email }, include: { profile: { include: { stakeholder: { select: { id: true } } } } } })
}

export function storeSession(token: string, userId: string, expiresAt: Date) {
  return prisma.portalSession.create({ data: { tokenHash: digest(token), userId, expiresAt } })
}

export function loadSession(token: string) {
  return prisma.portalSession.findFirst({
    where: { tokenHash: digest(token), expiresAt: { gt: new Date() }, user: { isActive: true } },
    include: { user: { include: { profile: { include: { stakeholder: { select: { id: true } } } } } } },
  })
}

export function revokeSession(token: string) {
  return prisma.portalSession.deleteMany({ where: { tokenHash: digest(token) } })
}

export function purgeExpiredSessions() {
  return prisma.portalSession.deleteMany({ where: { expiresAt: { lte: new Date() } } })
}
