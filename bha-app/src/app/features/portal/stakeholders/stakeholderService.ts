import { queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/app/features/portal/shared/api/api'
import { dataError } from '@/app/features/portal/shared/lib/dataError'
import type { Stakeholder } from 'bha-shared'

export async function getStakeholders(includeInactive = false): Promise<Stakeholder[]> {
  try {
    const qs = includeInactive ? '?includeInactive=true' : ''
    return await apiFetch<Stakeholder[]>(`/api/stakeholders${qs}`)
  } catch (error) {
    throw dataError('Loading stakeholders', error)
  }
}

export type StakeholderInput = {
  profileId?: string
  profile_id?: string | null
  displayName?: string
  display_name?: string
  ownershipPercentage?: number
  ownership_percentage?: number
  expenseSharePercentage?: number
  expense_share_percentage?: number
  joinedOn?: string
  joined_on?: string
  notes?: string | null
  left_on?: string | null
  is_active?: boolean
}

export async function createStakeholder(input: StakeholderInput): Promise<Stakeholder> {
  try {
    return await apiFetch<Stakeholder>('/api/stakeholders', {
      method: 'POST',
      body: JSON.stringify({
        profile_id: input.profileId ?? input.profile_id,
        display_name: input.displayName ?? input.display_name,
        ownership_percentage: input.ownershipPercentage ?? input.ownership_percentage,
        expense_share_percentage: input.expenseSharePercentage ?? input.expense_share_percentage,
        joined_on: input.joinedOn ?? input.joined_on,
        notes: input.notes ?? null,
      }),
    })
  } catch (error) {
    throw dataError('Creating stakeholder', error)
  }
}

export async function updateStakeholder(
  id: string,
  input: StakeholderInput & { is_active?: boolean; left_on?: string | null },
): Promise<Stakeholder> {
  try {
    return await apiFetch<Stakeholder>(`/api/stakeholders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        profile_id: input.profile_id,
        display_name: input.displayName ?? input.display_name,
        ownership_percentage: input.ownershipPercentage ?? input.ownership_percentage,
        expense_share_percentage: input.expenseSharePercentage ?? input.expense_share_percentage,
        notes: input.notes ?? null,
        is_active: input.is_active ?? true,
        left_on: input.left_on ?? null,
      }),
    })
  } catch (error) {
    throw dataError('Updating stakeholder', error)
  }
}

export async function deleteStakeholder(id: string): Promise<Stakeholder> {
  try {
    return await apiFetch<Stakeholder>(`/api/stakeholders/${id}`, { method: 'DELETE' })
  } catch (error) {
    throw dataError('Deleting stakeholder', error)
  }
}

export function stakeholdersQuery(includeInactive = false) {
  return queryOptions({ queryKey: ['stakeholders', includeInactive], queryFn: () => getStakeholders(includeInactive) })
}

export function splitStakeholderShares() {
  return apiFetch('/api/stakeholders/split-equally', { method: 'POST' })
}
