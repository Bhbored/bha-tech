import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch, ApiError } from '@/app/features/portal/shared/api/api'
import type { Session } from 'bha-shared'

const sessionKey = ['session'] as const

export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: ({ signal }) => apiFetch<Session>('/api/auth/session', { signal }),
  })
}

export function useLogin() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) => apiFetch<Session>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
    onSuccess: (session) => {
      client.removeQueries({ predicate: query => query.queryKey[0] !== 'session' })
      client.setQueryData(sessionKey, session)
    },
  })
}

export function useLogout() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch('/api/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      client.removeQueries({ predicate: query => query.queryKey[0] !== 'session' })
      client.setQueryData<Session>(sessionKey, { user: null })
    },
  })
}

export function installSessionExpiryHandler(client: ReturnType<typeof useQueryClient>) {
  const expireSession = () => {
    client.removeQueries({ predicate: query => query.queryKey[0] !== 'session' })
    client.setQueryData<Session>(sessionKey, { user: null })
  }
  window.addEventListener('portal-session-expired', expireSession)
  return () => window.removeEventListener('portal-session-expired', expireSession)
}

export function shouldRetry(failureCount: number, error: Error) {
  return failureCount < 2 && (!(error instanceof ApiError) || error.status >= 500)
}
