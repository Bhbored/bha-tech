import type { UserRole } from 'bha-shared'

export function isCofounder(role: UserRole) {
  return role === 'cofounder'
}

export function isCofounderOrEmployee(role: UserRole) {
  return role === 'cofounder' || role === 'employee'
}
