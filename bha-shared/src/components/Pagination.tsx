import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getTotalPages } from '../utils/pagination'

export interface PaginationProps {
  readonly currentPage: number
  readonly pageSize: number
  readonly totalItems: number
  readonly onPageChange: (page: number) => void
  readonly disabled?: boolean
  readonly buttonClassName?: string
}

export function Pagination({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  disabled = false,
  buttonClassName = '',
}: PaginationProps) {
  const totalPages = getTotalPages(totalItems, pageSize)
  if (totalItems <= pageSize && currentPage <= 1) return null

  const from = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const to = Math.min(currentPage * pageSize, totalItems)

  return (
    <div className="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        Showing <span className="font-bold text-foreground">{from}</span>–
        <span className="font-bold text-foreground">{to}</span> of{' '}
        <span className="font-bold text-foreground">{totalItems}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={`${buttonClassName} px-3`}
          disabled={disabled || currentPage <= 1}
          aria-label="Previous page"
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <p className="min-w-24 text-center text-sm font-bold">
          Page {currentPage} / {totalPages}
        </p>
        <button
          type="button"
          className={`${buttonClassName} px-3`}
          disabled={disabled || currentPage >= totalPages}
          aria-label="Next page"
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
