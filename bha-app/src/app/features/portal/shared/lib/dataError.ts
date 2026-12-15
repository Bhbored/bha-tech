import { ApiError } from '../api/api'

export function dataError(operation: string, error: unknown): Error {
  if (error instanceof ApiError) return new ApiError(`${operation} failed. ${error.message}`, error.status)
  const detail = error instanceof Error ? error.message : String(error)
  return new Error(`${operation} failed. ${detail}`, { cause: error })
}
