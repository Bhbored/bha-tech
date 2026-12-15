export const AUDIT_ACTIONS = [
  'insert',
  'update',
  'delete',
  'month_closed',
  'month_reopened',
] as const

export const AUDIT_ENTITY_TYPES = [
  'transactions',
  'stakeholders',
  'financial_month',
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]
export type AuditEntityType = (typeof AUDIT_ENTITY_TYPES)[number]
