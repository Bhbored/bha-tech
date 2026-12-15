export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 100

export type PaginationQuery = {
  page?: number
  pageSize?: number
}

export type PaginatedResponse<T> = {
  data: T[]
  totalItems: number
  pageSize: number
  currentPage: number
  totalPages: number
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
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1)
  return {
    data,
    totalItems,
    pageSize,
    currentPage,
    totalPages,
  }
}
