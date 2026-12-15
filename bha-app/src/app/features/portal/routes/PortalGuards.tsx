import { Suspense, useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { installSessionExpiryHandler, shouldRetry, useSession } from '@/app/features/portal/providers/session'
import { ErrorBanner, LoadingBlock } from '@/app/features/portal/shared/components/PortalPrimitives'
import PortalLayout from '@/app/features/portal/shell/PortalLayout'

export function PortalProviders() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: shouldRetry } },
  }))
  useEffect(() => installSessionExpiryHandler(queryClient), [queryClient])

  return (
    <QueryClientProvider client={queryClient}>
      <div className="portal">
        <Suspense fallback={<LoadingBlock />}>
          <Outlet />
        </Suspense>
      </div>
    </QueryClientProvider>
  )
}

export function ProtectedPortal() {
  const session = useSession()
  const location = useLocation()
  if (session.isPending) return <LoadingBlock label="Checking session…" />
  if (session.isError) return <ErrorBanner message={session.error.message} />
  if (!session.data.user) return <Navigate to={'/login?next=' + encodeURIComponent(location.pathname + location.search)} replace />
  return <PortalLayout><Outlet /></PortalLayout>
}
