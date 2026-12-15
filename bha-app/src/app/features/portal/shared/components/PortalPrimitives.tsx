import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

export function Panel({
  children,
  className = '',
}: {
  readonly children: ReactNode
  readonly className?: string
}) {
  return (
    <div className={`border border-line bg-surface p-5 sm:p-6 ${className}`}>{children}</div>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  readonly label: string
  readonly value: string
  readonly hint?: string
  readonly icon?: ReactNode
}) {
  return (
    <article className="border border-line bg-surface p-5">
      {icon ? <div className="text-accent">{icon}</div> : null}
      <p className="mt-4 text-xs font-bold uppercase tracking-[.12em] text-muted">{label}</p>
      <p className="mt-2 text-2xl font-medium tracking-[-.04em] text-foreground">{value}</p>
      {hint ? <p className="mt-2 text-sm leading-6 text-muted">{hint}</p> : null}
    </article>
  )
}

export function PageIntro({
  kicker,
  title,
  description,
  action,
}: {
  readonly kicker: string
  readonly title: string
  readonly description: string
  readonly action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="section-kicker">{kicker}</p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-.05em] sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">{description}</p>
      </div>
      {action}
    </div>
  )
}

export function ErrorBanner({ message }: { readonly message: string }) {
  return (
    <p role="alert" className="border border-danger/40 bg-danger/10 p-4 text-sm font-semibold text-danger">
      {message}
    </p>
  )
}

export function EmptyState({ title, description }: { readonly title: string; readonly description: string }) {
  return (
    <div className="border border-dashed border-line bg-background-soft px-6 py-12 text-center">
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
    </div>
  )
}

export function LoadingBlock({ label = 'Loading…' }: { readonly label?: string }) {
  return (
    <div className="grid place-items-center gap-3 border border-line bg-surface px-6 py-16 text-muted" role="status">
      <LoaderCircle className="text-accent" size={22} />
      <p className="text-sm">{label}</p>
    </div>
  )
}

export function Field({
  label,
  children,
}: {
  readonly label: string
  readonly children: ReactNode
}) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  )
}

export const controlClass =
  'min-h-11 w-full border border-line bg-surface px-3 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30'

export const buttonPrimaryClass =
  'inline-flex min-h-11 items-center justify-center border border-primary bg-primary px-4 text-sm font-bold text-background hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60'

export const buttonGhostClass =
  'inline-flex min-h-11 items-center justify-center border border-line px-4 text-sm font-bold text-muted hover:border-accent hover:text-accent disabled:opacity-50'
