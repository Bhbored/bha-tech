import type { AUDIT_ACTIONS, AUDIT_ENTITY_TYPES } from '../constants/audit'

export type AuditAction = (typeof AUDIT_ACTIONS)[number]
export type AuditEntityType = (typeof AUDIT_ENTITY_TYPES)[number]
