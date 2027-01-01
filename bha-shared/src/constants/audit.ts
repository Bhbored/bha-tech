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
  'project',
  'project_member',
  'project_customer',
  'invoice',
  'account',
] as const
