import {
  CalendarRange,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  ScrollText,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useLogout, useSession } from '@/app/features/portal/providers/session'
import { useState, type ReactNode } from 'react'
import { RoleGuard } from '@/app/features/portal/shared/components/RoleGuard'
import { buttonGhostClass } from '@/app/features/portal/shared/components/PortalPrimitives'
import { Logo } from '@/app/features/portal/shared/components/Logo'
import type { UserRole } from 'bha-shared'

const navItems = [
  { to: '/portal', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/portal/projects', label: 'Projects', icon: ClipboardList },
  { to: '/portal/transactions', label: 'Transactions', icon: Receipt },
  { to: '/portal/stakeholders', label: 'Stakeholders', icon: Users },
  { to: '/portal/months', label: 'Months & Closing', icon: CalendarRange },
  {
    to: '/portal/users',
    label: 'Users',
    icon: UserPlus,
    roles: ['admin'] as const satisfies readonly UserRole[],
  },
  {
    to: '/portal/audit',
    label: 'Audit',
    icon: ScrollText,
    roles: ['admin'] as const satisfies readonly UserRole[],
  },
]

export default function PortalLayout({ children }: { readonly children: ReactNode }) {
  const { data: session } = useSession()
  const { pathname } = useLocation()
  const logout = useLogout()
  const [open, setOpen] = useState(false)
  const linkClass = (active: boolean) =>
    `flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm font-bold ${
      active ? 'bg-primary/10 text-accent' : 'text-muted hover:bg-background-soft hover:text-foreground'
    }`

  const isActive = (to: string, end?: boolean) => {
    if (end) return pathname === to
    return pathname === to || pathname.startsWith(`${to}/`)
  }

  const navigation = (
    <nav className="space-y-1" aria-label="Portal">
      {navItems.filter(item => session?.user?.hasFinanceAccess !== false ||
        ['/portal', '/portal/projects'].includes(item.to)).map((item) => {
        const active = isActive(item.to, item.end)
        const link = (
          <Link
            key={item.to}
            to={item.to}
            className={linkClass(active)}
            aria-current={active ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            <item.icon size={18} />
            {item.label}
          </Link>
        )
        if (!item.roles) return link
        return (
          <RoleGuard key={item.to} allow={item.roles}>
            {link}
          </RoleGuard>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-dvh bg-background">
      <div className="border-b border-line bg-background/90 lg:hidden">
        <div className="portal-shell flex h-16 items-center justify-between">
          <Logo />
          <button
            type="button"
            className={buttonGhostClass}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className="portal-shell grid gap-6 py-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-8">
        <aside className={`${open ? 'block' : 'hidden'} border border-line bg-surface p-4 lg:block`}>
          <div className="mb-6 hidden lg:block">
            <Logo />
            <p className="mt-4 text-xs font-bold uppercase tracking-[.12em] text-accent">
              Internal finance
            </p>
          </div>
          {navigation}
          <div className="mt-8 border border-line bg-background-soft p-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid size-9 place-items-center border border-line bg-background text-accent">
                <ClipboardList size={16} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{session?.user?.name ?? 'User'}</p>
                <p className="truncate text-xs text-muted">{session?.user?.email}</p>
                <p className="mt-1 text-xs font-bold capitalize text-accent">
                  {session?.user?.role ?? '…'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className={`${buttonGhostClass} mt-4 w-full`}
            >
              <LogOut className="mr-2" size={16} />
              {logout.isPending ? 'Signing out…' : 'Sign Out'}
            </button>
            {logout.error ? <p className="mt-3 text-xs font-semibold text-danger">{logout.error.message}</p> : null}
          </div>
          <Link to="/" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-accent">
            Public website
          </Link>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}
