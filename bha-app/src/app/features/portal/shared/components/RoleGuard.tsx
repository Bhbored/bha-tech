import type { ReactNode } from 'react'
import { useSession } from '@/app/features/portal/providers/session'
import type { UserRole } from 'bha-shared'

export function RoleGuard({
  allow,
  children,
  fallback = null,
}: {
  readonly allow: readonly UserRole[]
  readonly children: ReactNode
  readonly fallback?: ReactNode
}) {
  const { data } = useSession()
  const role = data?.user?.role as UserRole | undefined
  if (!role || !allow.includes(role)) return <>{fallback}</>
  return <>{children}</>
}
