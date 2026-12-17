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
