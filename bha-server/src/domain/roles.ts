import type { UserRole } from 'bha-shared'

export function isAdmin(role: UserRole) {
  return role === 'admin'
}
