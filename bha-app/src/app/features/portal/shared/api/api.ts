export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message) }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type') && init.body) headers.set('Content-Type', 'application/json')

  const response = await fetch(path, {
    ...init,
    headers,
    credentials: 'include',
  })

  if (response.status === 204) return undefined as T
  if (!response.ok) {
    let message = response.statusText
    try {
      const body = (await response.json()) as { message?: string }
      message = body.message || message
    } catch {
      /* ignore */
    }
    if (response.status === 401 && path !== '/api/auth/login') {
      window.dispatchEvent(new Event('portal-session-expired'))
    }
    throw new ApiError(message || 'Request failed', response.status)
  }

  if (response.headers.get('content-length') === '0') return undefined as T
  return (await response.json()) as T
}
