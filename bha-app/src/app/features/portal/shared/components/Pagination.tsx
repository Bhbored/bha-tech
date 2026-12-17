import { Pagination as SharedPagination, type PaginationProps } from 'bha-shared/components'
import { buttonGhostClass } from './PortalPrimitives'

export function Pagination(props: Omit<PaginationProps, 'buttonClassName'>) {
  return <SharedPagination {...props} buttonClassName={buttonGhostClass} />
}
