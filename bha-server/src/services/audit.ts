import { prisma } from '../repositories/database'
import { buildPaginatedResponse, normalizePagination, type PaginationQuery } from 'bha-shared'
import { serializeAuditLog } from '../repositories/serializers'
import type { Prisma } from '@prisma/client'

export {
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
  type AuditAction,
  type AuditEntityType,
} from 'bha-shared'

export type AuditFilters = PaginationQuery & {
  action?: string
  entityType?: string
}

export async function getPaginatedAuditLogs(query: AuditFilters = {}) {
  const { currentPage, pageSize, skip } = normalizePagination(query)

  const where: Prisma.AuditLogWhereInput = {
    ...(query.action ? { action: query.action } : {}),
    ...(query.entityType ? { entityType: query.entityType } : {}),
  }

  const [logs, totalItems] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: { project: { select: { name: true } }, actorProfile: { select: { fullName: true } } },
      skip,
      take: pageSize,
    }),
    prisma.auditLog.count({ where }),
  ])

  return buildPaginatedResponse(logs.map(serializeAuditLog), totalItems, currentPage, pageSize)
}

export async function writeAuditLog(params: {
  projectId?: string
  operationId?: string
  actorProfileId?: string | null
  action: string
  entityType: string
  entityId?: string | null
  oldValues?: unknown
  newValues?: unknown
}, db: Prisma.TransactionClient = prisma) {
  await db.auditLog.create({
    data: {
      projectId: params.projectId,
      operationId: params.operationId,
      actorProfileId: params.actorProfileId ?? null,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      oldValues: (params.oldValues ?? undefined) as Prisma.InputJsonValue | undefined,
      newValues: (params.newValues ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  })
}
