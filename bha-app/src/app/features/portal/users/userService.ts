import { apiFetch } from '@/app/features/portal/shared/api/api'
import { dataError } from '@/app/features/portal/shared/lib/dataError'
import type { Profile, UserRole } from 'bha-shared'

export async function listProfiles(): Promise<Profile[]> {
  try {
    return await apiFetch<Profile[]>('/api/profiles')
  } catch (error) {
    throw dataError('Loading users', error)
  }
}

export async function createAccount(input: {
  fullName: string
  email: string
  password: string
  role: UserRole
}) {
  try {
    return await apiFetch<{ success: boolean; userId: string; email: string; profile: Profile }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({
          full_name: input.fullName,
          email: input.email,
          password: input.password,
          role: input.role,
        }),
      },
    )
  } catch (error) {
    throw dataError('Creating account', error)
  }
}
