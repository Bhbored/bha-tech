import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../constants/pagination'
import type { PaginationQuery, PaginatedResponse } from '../interfaces/pagination'

export function getTotalPages(totalItems: number, pageSize: number) {
  return Math.max(1, Math.ceil(totalItems / pageSize) || 1)
}

export function normalizePagination(input: PaginationQuery = {}): {
  currentPage: number
  pageSize: number
  skip: number
} {
  const currentPage = Math.max(1, Math.floor(input.page ?? 1) || 1)
  const rawSize = Math.floor(input.pageSize ?? DEFAULT_PAGE_SIZE) || DEFAULT_PAGE_SIZE
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, rawSize))
  return {
    currentPage,
    pageSize,
    skip: (currentPage - 1) * pageSize,
  }
}

export function parsePaginationSearchParams(sp: URLSearchParams): PaginationQuery {
  const page = sp.get('page')
  const pageSize = sp.get('pageSize') ?? sp.get('page_size')
  return {
    page: page ? Number(page) : undefined,
    pageSize: pageSize ? Number(pageSize) : undefined,
  }
}

export function buildPaginatedResponse<T>(
  data: T[],
  totalItems: number,
  currentPage: number,
  pageSize: number,
): PaginatedResponse<T> {
  const totalPages = getTotalPages(totalItems, pageSize)
  return {
    data,
    totalItems,
    pageSize,
    currentPage,
    totalPages,
  }
}
