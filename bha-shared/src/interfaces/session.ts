import type { UserRole } from '../types/finance'

export interface SessionUser {
  hasFinanceAccess?: boolean
  id: string
  name: string
  email: string
  role: UserRole
}

export interface Session {
  user: SessionUser | null
}
