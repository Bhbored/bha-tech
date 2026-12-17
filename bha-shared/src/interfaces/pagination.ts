export interface PaginationQuery {
  page?: number
  pageSize?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  totalItems: number
  pageSize: number
  currentPage: number
  totalPages: number
}

export type Paginated<T> = PaginatedResponse<T>
