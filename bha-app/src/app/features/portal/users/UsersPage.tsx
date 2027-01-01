import { apiFetch } from '../shared/api/api'
import { useQuery } from '@tanstack/react-query'
import { usePortalMutation } from '@/app/features/portal/shared/api/query'
import type { FormEvent } from 'react'
import { useState } from 'react'
import {
  EmptyState,
  ErrorBanner,
  Field,
  LoadingBlock,
  PageIntro,
  Panel,
  buttonPrimaryClass,
  controlClass,
} from '@/app/features/portal/shared/components/PortalPrimitives'
import { RoleGuard } from '@/app/features/portal/shared/components/RoleGuard'
import { createAccount, listProfiles } from '@/app/features/portal/users/userService'
import { formatDate, formatLabel } from 'bha-shared'
import type { UserRole } from 'bha-shared'

const roles: UserRole[] = ['member']

const emptyForm = {
  fullName: '',
  email: '',
  password: '',
  role: 'member' as UserRole,
}

export default function UsersPage() {
  const profilesQuery = useQuery({ queryKey: ['profiles', 'users'], queryFn: listProfiles })
  const create = usePortalMutation(createAccount, ['profiles'])
  const profiles = profilesQuery.data ?? []
  const [form, setForm] = useState(emptyForm)
  const loading = profilesQuery.isPending
  const saving = create.isPending
  const [nextAdmin, setNextAdmin] = useState('')
  const [confirmAdmin, setConfirmAdmin] = useState(false)
  const transfer = usePortalMutation((profileId: string) => apiFetch('/api/auth/admin', {
    method: 'PUT', body: JSON.stringify({ profileId }),
  }), ['profiles'])
  const status = usePortalMutation((payload: { profileId: string; active: boolean }) => apiFetch('/api/auth/account-status', {
    method: 'PUT', body: JSON.stringify(payload),
  }), ['profiles'])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    try {
      await create.mutateAsync({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        role: form.role,
      })
      setForm(emptyForm)
      setSuccess(`Account created for ${form.email}.`)

    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to create account.')
    }
  }

  return (
    <RoleGuard
      allow={['admin']}
      fallback={
        <EmptyState
          title="Users restricted"
          description="Only admins can create accounts and assign roles."
        />
      }
    >
      <div className="space-y-6">
        <PageIntro
          kicker="Access"
          title="Users & roles"
          description="Create member accounts. Transfer admin access separately."
        />

        {error || profilesQuery.error ? <ErrorBanner message={error || profilesQuery.error?.message || ""} /> : null}
        {success ? (
          <p className="rounded-sm border border-line bg-surface p-4 text-sm font-semibold text-accent">
            {success}
          </p>
        ) : null}

        <Panel>
          <h2 className="text-lg font-bold">Account access</h2>
          <ul className="mt-3 space-y-3">
            {profiles.filter(profile => profile.role === 'member').map(profile => (
              <li key={profile.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{profile.full_name}</span>
                <button className={buttonPrimaryClass} disabled={status.isPending} onClick={() => {
                  status.mutate({ profileId: profile.id, active: !profile.is_active }, {
                    onError: reason => setError(reason.message),
                  })
                }}>{profile.is_active ? 'Disable sign-in' : 'Enable sign-in'}</button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h2 className="text-lg font-bold">Transfer admin access</h2>
          <form className="mt-4 grid gap-3" onSubmit={async event => {
            event.preventDefault()
            setError('')
            try {
              await transfer.mutateAsync(nextAdmin)
              window.location.assign('/login')
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : 'Unable to transfer access.')
            }
          }}>
            <Field label="New admin">
              <select className={controlClass} required value={nextAdmin} onChange={event => setNextAdmin(event.target.value)}>
                <option value="">Select an account</option>
                {profiles.filter(profile => profile.is_active && profile.role === 'member').map(profile =>
                  <option key={profile.id} value={profile.id}>{profile.full_name}</option>)}
              </select>
            </Field>
            <label><input type="checkbox" checked={confirmAdmin} onChange={event => setConfirmAdmin(event.target.checked)} required /> I understand my account will become a member.</label>
            <button className={buttonPrimaryClass} disabled={transfer.isPending}>Transfer access</button>
          </form>
        </Panel>
        <Panel>
          <h2 className="text-lg font-bold">Create account</h2>
          <form className="mt-5 grid gap-4 md:grid-cols-2" onSubmit={submit}>
            <Field label="Full name">
              <input
                required
                className={controlClass}
                value={form.fullName}
                onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
              />
            </Field>
            <Field label="Email">
              <input
                required
                type="email"
                className={controlClass}
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
            </Field>
            <Field label="Temporary password">
              <input
                required
                type="password"
                minLength={6}
                className={controlClass}
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              />
            </Field>
            <Field label="Role">
              <select
                className={controlClass}
                value={form.role}
                onChange={(event) =>
                  setForm((current) => ({ ...current, role: event.target.value as UserRole }))
                }
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {formatLabel(role)}
                  </option>
                ))}
              </select>
            </Field>
            <div className="md:col-span-2">
              <button type="submit" className={buttonPrimaryClass} disabled={saving}>
                {saving ? 'Creating…' : 'Create account'}
              </button>
              <p className="mt-3 text-xs text-muted">
                Password must include a lowercase letter and a non-alphanumeric character.
              </p>
            </div>
          </form>
        </Panel>

        {loading ? <LoadingBlock label="Loading users…" /> : null}

        {!loading ? (
          <Panel>
            <h2 className="text-lg font-bold">Existing accounts</h2>
            {profiles.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No accounts yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="py-3 pr-4">Name</th>
                      <th className="py-3 pr-4">Email</th>
                      <th className="py-3 pr-4">Role</th>
                      <th className="py-3 pr-4">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profiles.map((row) => (
                      <tr key={row.id} className="border-t border-line">
                        <td className="py-3 pr-4 font-bold">{row.full_name}</td>
                        <td className="py-3 pr-4 text-muted">{row.email ?? '—'}</td>
                        <td className="py-3 pr-4 capitalize">{formatLabel(row.role)}</td>
                        <td className="py-3 pr-4 text-muted">{formatDate(row.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        ) : null}
      </div>
    </RoleGuard>
  )
}
