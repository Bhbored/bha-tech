import type { UserRole } from '../types/finance'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface Session {
  user: SessionUser | null
}
