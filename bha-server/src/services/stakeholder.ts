import { AppError } from '../domain/errors'
import { prisma } from '../repositories/database'
import { serializeStakeholder } from '../repositories/serializers'
import { writeAuditLog } from './audit'

export async function getActiveStakeholders() {
  const stakeholders = await prisma.stakeholder.findMany({
    where: { isActive: true },
    orderBy: { displayName: 'asc' },
  })
  return stakeholders.map(serializeStakeholder)
}

export async function getAllStakeholders() {
  const stakeholders = await prisma.stakeholder.findMany({
    orderBy: { displayName: 'asc' },
  })
  return stakeholders.map(serializeStakeholder)
}

export async function getStakeholderById(id: string) {
  const stakeholder = await prisma.stakeholder.findUnique({ where: { id } })
  if (!stakeholder || !stakeholder.isActive) return null
  return serializeStakeholder(stakeholder)
}

export async function createStakeholder(
  request: {
    profileId?: string
    displayName: string
    ownershipPercentage: number
    expenseSharePercentage: number
    joinedOn?: string
    notes?: string | null
  },
  actorId: string,
) {
  return prisma.$transaction(async (tx) => {
    if (request.profileId) {
    const profile = await tx.profile.findUnique({ where: { id: request.profileId } })
    if (!profile) throw new AppError('Profile not found.', 404)

    const existing = await tx.stakeholder.findUnique({ where: { profileId: request.profileId } })
    if (existing) throw new AppError('Profile already has a stakeholder record.')
    }

    const entity = await tx.stakeholder.create({
      data: {
        profileId: request.profileId,
        displayName: request.displayName.trim(),
        ownershipPercentage: request.ownershipPercentage,
        expenseSharePercentage: request.expenseSharePercentage,
        joinedOn: request.joinedOn ? new Date(request.joinedOn) : new Date(),
        notes: request.notes ?? null,
        isActive: true,
      },
    })

    await writeAuditLog({
      actorProfileId: actorId,
      action: 'insert',
      entityType: 'stakeholders',
      entityId: entity.id,
      newValues: serializeStakeholder(entity),
    }, tx)

    return serializeStakeholder(entity)
  }, { isolationLevel: 'Serializable' })
}

export async function updateStakeholder(
  request: {
    id: string
    profileId?: string | null
    displayName: string
    ownershipPercentage: number
    expenseSharePercentage: number
    leftOn?: string | null
    isActive: boolean
    notes?: string | null
  },
  actorId: string,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.stakeholder.findUnique({ where: { id: request.id } })
    if (!existing) return null

    const oldSnapshot = {
      profileId: existing.profileId,
      displayName: existing.displayName,
      ownershipPercentage: Number(existing.ownershipPercentage),
      expenseSharePercentage: Number(existing.expenseSharePercentage),
      leftOn: existing.leftOn,
      isActive: existing.isActive,
      notes: existing.notes,
    }

    const updated = await tx.stakeholder.update({
      where: { id: request.id },
      data: {
        profileId: request.profileId,
        displayName: request.displayName.trim(),
        ownershipPercentage: request.ownershipPercentage,
        expenseSharePercentage: request.expenseSharePercentage,
        leftOn: request.leftOn ? new Date(request.leftOn) : null,
        isActive: request.isActive,
        notes: request.notes ?? null,
      },
    })

    await writeAuditLog({
      actorProfileId: actorId,
      action: 'update',
      entityType: 'stakeholders',
      entityId: updated.id,
      oldValues: oldSnapshot,
      newValues: serializeStakeholder(updated),
    }, tx)

    return serializeStakeholder(updated)
  }, { isolationLevel: 'Serializable' })
}

export async function softDeleteStakeholder(id: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.stakeholder.findUnique({ where: { id } })
    if (!existing) return null
    if (!existing.isActive) return serializeStakeholder(existing)

    const oldSnapshot = serializeStakeholder(existing)
    const updated = await tx.stakeholder.update({
      where: { id },
      data: {
        isActive: false,
        leftOn: new Date(),
        ownershipPercentage: 0,
        expenseSharePercentage: 0,
      },
    })

    await writeAuditLog({
      actorProfileId: actorId,
      action: 'delete',
      entityType: 'stakeholders',
      entityId: id,
      oldValues: oldSnapshot,
      newValues: serializeStakeholder(updated),
    }, tx)

    return serializeStakeholder(updated)
  }, { isolationLevel: 'Serializable' })
}

export async function getStakeholderIdForUser(userId: string) {
  const stakeholder = await prisma.stakeholder.findUnique({ where: { profileId: userId } })
  return stakeholder?.id ?? null
}

export async function splitStakeholderShares(actorId: string) {
  return prisma.$transaction(async tx => {
    const active = await tx.stakeholder.findMany({ where: { isActive: true }, orderBy: { id: 'asc' } })
    if (active.length === 0) return []
    const precision = 1_000_000
    const share = Math.floor(precision / active.length)
    const result = []
    for (const [index, stakeholder] of active.entries()) {
      const percentage = (share + (index < precision % active.length ? 1 : 0)) / 10_000
      const updated = await tx.stakeholder.update({
        where: { id: stakeholder.id },
        data: { ownershipPercentage: percentage, expenseSharePercentage: percentage },
      })
      const snapshot = serializeStakeholder(updated)
      await writeAuditLog({ actorProfileId: actorId, action: 'update', entityType: 'stakeholders', entityId: stakeholder.id, oldValues: serializeStakeholder(stakeholder), newValues: snapshot }, tx)
      result.push(snapshot)
    }
    return result
  }, { isolationLevel: 'Serializable' })
}
