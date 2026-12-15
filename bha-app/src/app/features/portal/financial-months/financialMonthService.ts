import { queryOptions } from '@tanstack/react-query'
import { apiFetch } from '@/app/features/portal/shared/api/api'
import { dataError } from '@/app/features/portal/shared/lib/dataError'
import type { FinancialMonth } from 'bha-shared'

export async function getFinancialMonths(): Promise<FinancialMonth[]> {
  try {
    return await apiFetch<FinancialMonth[]>('/api/financial-months')
  } catch (error) {
    throw dataError('Loading financial months', error)
  }
}

export async function getOrCreateCurrentFinancialMonth(): Promise<FinancialMonth> {
  try {
    return await apiFetch<FinancialMonth>('/api/financial-months/current', { method: 'POST' })
  } catch (error) {
    throw dataError('Creating current month', error)
  }
}

export function monthsQuery() {
  return queryOptions({ queryKey: ['months'], queryFn: getFinancialMonths })
}
