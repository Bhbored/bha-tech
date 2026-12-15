import { apiFetch } from '@/app/features/portal/shared/api/api'
import { dataError } from '@/app/features/portal/shared/lib/dataError'
import { DEFAULT_PAGE_SIZE } from 'bha-shared'
import type { AuditLog, Paginated } from 'bha-shared'

export type AuditFilters = {
  page?: number
  pageSize?: number
  action?: string
  entityType?: string
}

export async function getAuditLogs(filters: AuditFilters = {}): Promise<Paginated<AuditLog>> {
  try {
    const params = new URLSearchParams()
    params.set('page', String(filters.page ?? 1))
    params.set('pageSize', String(filters.pageSize ?? DEFAULT_PAGE_SIZE))
    if (filters.action) params.set('action', filters.action)
    if (filters.entityType) params.set('entityType', filters.entityType)
    return await apiFetch<Paginated<AuditLog>>(`/api/audit?${params.toString()}`)
  } catch (error) {
    throw dataError('Loading audit logs', error)
  }
}
