import { apiFetch } from '@/app/features/portal/shared/api/api'
import { dataError } from '@/app/features/portal/shared/lib/dataError'
import type { Profile } from 'bha-shared'

export async function getActiveProfiles(): Promise<Profile[]> {
  try {
    const profiles = await apiFetch<Profile[]>('/api/profiles')
    return profiles.filter((p) => p.is_active)
  } catch (error) {
    throw dataError('Loading profiles', error)
  }
}
