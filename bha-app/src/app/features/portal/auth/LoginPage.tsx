import { useState, type FormEvent } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useLogin, useSession } from '@/app/features/portal/providers/session'
import { Logo } from '@/app/features/portal/shared/components/Logo'
import { buttonPrimaryClass, controlClass, ErrorBanner } from '@/app/features/portal/shared/components/PortalPrimitives'

export default function LoginPage() {
  const [params] = useSearchParams()
  const next = params.get('next') ?? ''
  const destination = /^\/portal(?:\/|$)/.test(next) && !next.includes('\\') ? next : '/portal'
  const session = useSession()
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (session.data?.user) return <Navigate to={destination} replace />

  function submit(event: FormEvent) {
    event.preventDefault()
    login.mutate({ email, password })
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <section className="w-full max-w-md space-y-6 border border-line bg-surface p-7 sm:p-9">
        <Logo />
        <h1 className="text-3xl font-medium">Sign in to Finance</h1>
        {login.error ? <ErrorBanner message={login.error.message} /> : null}
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-bold">
            Email
            <input className={controlClass} type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} />
          </label>
          <label className="block text-sm font-bold">
            Password
            <input className={controlClass} type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
          </label>
          <button className={buttonPrimaryClass} disabled={login.isPending}>
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}
