import { AppError } from '../domain/errors'
import { prisma } from '../repositories/database'
import { serializeProfile } from '../repositories/serializers'

export async function getProfileById(id: string, requesterId: string, isElevated: boolean) {
  const profile = await prisma.profile.findUnique({ where: { id }, include: { user: true } })
  if (!profile) return null

  if (!isElevated && profile.id !== requesterId) {
    throw new AppError('Not authorized.', 403)
  }

  return serializeProfile(profile)
}

export async function getAllProfiles() {
  const profiles = await prisma.profile.findMany({ orderBy: { createdAt: 'desc' }, include: { user: true } })
  return profiles.map(serializeProfile)
}

export async function getCurrentProfile(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { id: userId }, include: { user: true } })
  if (!profile) throw new AppError('Profile not found.', 404)
  return serializeProfile(profile)
}

export async function updateProfile(
  id: string,
  request: { fullName?: string; avatarUrl?: string | null },
  requesterId: string,
  isAdmin: boolean,
) {
  if (id !== requesterId && !isAdmin) {
    throw new AppError('Not authorized.', 403)
  }

  const profile = await prisma.profile.findUnique({ where: { id }, include: { user: true } })
  if (!profile) return null

  const updated = await prisma.profile.update({
    include: { user: true },
    where: { id },
    data: {
      ...(request.fullName?.trim() ? { fullName: request.fullName.trim() } : {}),
      ...(request.avatarUrl !== undefined ? { avatarUrl: request.avatarUrl } : {}),
    },
  })

  return serializeProfile(updated)
}
