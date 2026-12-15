import { Router } from 'express'
import { isCofounderOrEmployee } from '../domain/roles'
import { AppError } from '../domain/errors'
import { AUDIT_ACTIONS, AUDIT_ENTITY_TYPES, type AuditAction, type AuditEntityType } from 'bha-shared'
import { parsePaginationSearchParams } from 'bha-shared'
import { getPaginatedAuditLogs } from '../services/audit'
import { currentUser, searchParams } from './request'

const router = Router()

function parseOptionalEnum<T extends string>(
  value: string | null,
  allowed: readonly T[],
  label: string,
): T | undefined {
  if (!value) return undefined
  if (!(allowed as readonly string[]).includes(value)) {
    throw new AppError(`Invalid ${label}.`, 400)
  }
  return value as T
}

router.get('/audit', async (req, res) => {
  const user = currentUser(res)
  if (!isCofounderOrEmployee(user.role)) throw new AppError('Not authorized.', 403)

  const sp = searchParams(req)
  const pagination = parsePaginationSearchParams(sp)
  const action = parseOptionalEnum(
    sp.get('action'),
    AUDIT_ACTIONS,
    'audit action',
  ) as AuditAction | undefined
  const entityType = parseOptionalEnum(
    sp.get('entityType') ?? sp.get('entity_type') ?? sp.get('type'),
    AUDIT_ENTITY_TYPES,
    'audit entity type',
  ) as AuditEntityType | undefined

  const result = await getPaginatedAuditLogs({
    ...pagination,
    action,
    entityType,
  })
  return res.json(result)
})

export default router
