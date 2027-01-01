import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState, type FormEvent, type ReactNode } from 'react'
import { apiFetch } from '../shared/api/api'
import { useSession } from '../providers/session'
import { ErrorBanner, LoadingBlock, PageIntro, Panel, buttonPrimaryClass } from '../shared/components/PortalPrimitives'

type Project = { id: string; name: string; archived: boolean; dashboardUrl: string | null }
type Customer = { id: string; customer: { name: string }; contactEmail: string | null; notes: string | null; status: string; sourceReference?: string | null }
type Invoice = {
  id: string; issueDate?: string; total?: string; sourceReference?: string | null; payments?: Entry[]; number: string; customerName: string; projectCustomerId: string; dueDate: string; outstandingCents: number; overdue: boolean }
type Entry = {
  id: string; title: string; amount: string; transactionType: string; transactionDate: string
  status?: string; description?: string | null; externalReference?: string | null
  invoiceId?: string | null; distributionId?: string | null
  beneficiaryStakeholder?: { displayName: string } | null
  paidByStakeholder?: { displayName: string } | null
  allocations?: { stakeholderId: string; allocatedAmount: string; stakeholder: { displayName: string } }[]
}
function ProjectPanel({ title, children }: { title: string; children: ReactNode }) {
  return <Panel><h2 className="mb-4 font-semibold">{title}</h2>{children}</Panel>
}

type Detail = Project & {
  members: { profileId: string; profile: { fullName: string }; role: string | null }[]
  customers: Customer[]
  invoices: Invoice[]
  entries: Entry[]
  overhead?: { transactionId: string; amount: string; transaction: { title: string; transactionDate: string; financialMonth: { status: string } } }[]
  approvals: { id: string; title: string; beneficiaryName: string; remainingCents: number }[]
  canManageCustomers: boolean
  summary: Record<'revenue' | 'directCosts' | 'overhead' | 'funding' | 'fundingRepaid' | 'approved' | 'paid' | 'outstanding', number> | null
}
type Submit = (data: FormData) => void
const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
const amountInCents = (amount: string) => Math.round(Number(amount) * 100)
const formatKind = (kind: string) => kinds.find(([key]) => key === kind)?.[1] ?? kind.replaceAll('_', ' ')
const inputClass = 'w-full rounded border border-line bg-background px-3 py-2'
const read = (data: FormData, key: string) => String(data.get(key) ?? '').trim()
const optional = (data: FormData, key: string) => read(data, key) || undefined
function readCents(data: FormData, key: string) {
  const [whole, fraction = ''] = read(data, key).split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

function Field({ label, name, type = 'text', required = true, value }: {
  label: string; name: string; type?: string; required?: boolean; value?: string
}) {
  return <label className="grid gap-1 text-sm">{label}
    <input className={inputClass} name={name} type={type} required={required} defaultValue={value}
      {...(type === 'number' ? { min: 0, step: '0.01' } : {})} />
  </label>
}

function Choice({ label, name, options, optional: allowEmpty, value }: {
  label: string; name: string; options: [string, string][]; optional?: boolean; value?: string
}) {
  return <label className="grid gap-1 text-sm">{label}
    <select className={inputClass} name={name} required={!allowEmpty} defaultValue={value ?? ''}>
      <option value="">{allowEmpty ? 'None' : 'Select an option'}</option>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>
}

function Form({ title, button, children, submit, busy, resetKey }: {
  title: string; button: string; children: ReactNode; submit: Submit; busy: boolean; resetKey?: number
}) {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submit(new FormData(event.currentTarget))
  }
  return <details className="rounded border border-line p-4">
    <summary className="cursor-pointer font-semibold">{title}</summary>
    <form key={resetKey} onSubmit={onSubmit} className="mt-4 grid gap-3">
      {children}
      <button className={buttonPrimaryClass} disabled={busy}>{button}</button>
    </form>
  </details>
}

const kinds: [string, string][] = [
  ['income', 'Revenue or invoice payment'], ['expense', 'Project expense'],
  ['capital_contribution', 'Funding received'], ['funding_repayment', 'Funding repaid'],
  ['project_distribution', 'Approve profit share'], ['project_payout', 'Record profit payout'],
  ['reimbursement', 'Reimburse a stakeholder'],
]

export default function ProjectsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const cache = useQueryClient()
  const admin = useSession().data?.user?.role === 'admin'
  const [kind, setKind] = useState('income')
  const [allocations, setAllocations] = useState(0)
  const [overheadPage, setOverheadPage] = useState(1)
  const projects = useQuery({ queryKey: ['projects'], queryFn: () => apiFetch<Project[]>('/api/projects') })
  const detail = useQuery({ queryKey: ['projects', projectId], enabled: Boolean(projectId),
    queryFn: () => apiFetch<Detail>('/api/projects/' + projectId) })
  const profiles = useQuery({ queryKey: ['project-profiles'], enabled: admin && Boolean(projectId),
    queryFn: () => apiFetch<{ id: string; full_name: string }[]>('/api/profiles') })
  const stakeholders = useQuery({ queryKey: ['project-stakeholders'], enabled: admin && Boolean(projectId),
    queryFn: () => apiFetch<{ id: string; display_name: string }[]>('/api/stakeholders?includeInactive=true') })
  const customers = useQuery({ queryKey: ['company-customers'], enabled: admin && Boolean(projectId),
    queryFn: () => apiFetch<{ id: string; name: string }[]>('/api/customers') })
  const expenses = useQuery({ queryKey: ['project-overhead-options', projectId, overheadPage], enabled: admin && Boolean(projectId),
    queryFn: () => apiFetch<{ totalPages: number; data: { id: string; title: string; transactionDate: string; amountCents: number; allocatedCents: number }[] }>(
      '/api/projects/' + projectId + '/overhead?page=' + overheadPage) })
  const change = useMutation({
    mutationFn: ({ path, method, body }: { path: string; method: string; body: object }) =>
      apiFetch<Project | undefined>(path, { method, body: JSON.stringify(body) }),
    onSuccess: async (result, mutation) => {
      await cache.invalidateQueries()
      if (mutation.path === '/api/projects' && result?.id) navigate('/portal/projects/' + result.id)
    },
  })
  const call = (path: string, body: object, method = 'POST') => change.mutate({ path, method, body })
  const project = detail.data
  const base = '/api/projects/' + projectId
  const options: [string, string][] = (stakeholders.data ?? []).map(row => [row.id, row.display_name])
  const customerFields = (row?: Customer) => <>
    <Field label="Email" name="contactEmail" type="email" required={false} value={row?.contactEmail ?? ''} />
    <Choice label="Status" name="status" value={row?.status ?? 'active'} options={ [['active', 'Active'], ['inactive', 'Inactive']] } />
    <Field label="Notes" name="notes" required={false} value={row?.notes ?? ''} />
    <Field label="Source reference" name="sourceReference" required={false} value={row?.sourceReference ?? ''} />
  </>
  const customerDetails = (data: FormData) => ({ contactEmail: optional(data, 'contactEmail') ?? null,
    status: read(data, 'status'), notes: read(data, 'notes'), sourceReference: optional(data, 'sourceReference') ?? null })
  const error = change.error ?? detail.error ?? projects.error ?? profiles.error ?? stakeholders.error ?? customers.error ?? expenses.error

  return <div className="space-y-5">
    <PageIntro kicker="Company" title={project?.name ?? 'Projects'} description="Project teams, customers, invoices, and company finance." />
    {error && <ErrorBanner message={error.message} />}
    {projectId ? <Link to="/portal/projects">All projects</Link> : <>
      {projects.isPending && <LoadingBlock label="Loading projects" />}
      <ul className="grid gap-3 sm:grid-cols-2">
        {projects.data?.map(row => <li key={row.id} className="rounded border border-line p-4">
          <Link to={row.id} className="font-semibold">{row.name}</Link>{row.archived && <span className="ml-2 text-muted">Archived</span>}
        </li>)}
      </ul>
      {admin && <Form title="New project" button="Create project" busy={change.isPending}
        submit={data => call('/api/projects', { name: read(data, 'name'), dashboardUrl: optional(data, 'dashboardUrl') })}>
        <Field label="Name" name="name" /><Field label="Project dashboard URL" name="dashboardUrl" type="url" required={false} />
      </Form>}
    </>}
    {projectId && detail.isPending && <LoadingBlock label="Loading project" />}
    {project && <>
      {project.dashboardUrl && <a href={project.dashboardUrl}>Open project dashboard</a>}
      {project.summary && <ProjectPanel title="Finance overview">
        <dl className="grid gap-4 sm:grid-cols-3">
          {([
            ['Revenue received', project.summary.revenue], ['Direct costs', project.summary.directCosts],
            ['Allocated overhead', project.summary.overhead], ['Operating result', project.summary.revenue - project.summary.directCosts - project.summary.overhead],
            ['Funding received', project.summary.funding], ['Funding repaid', project.summary.fundingRepaid],
            ['Invoices outstanding', project.summary.outstanding], ['Approved profit unpaid', project.summary.approved - project.summary.paid],
            ['Profit paid', project.summary.paid],
          ] as const).map(([label, value]) => <div key={label}><dt className="text-muted">{label}</dt><dd className="font-semibold">{money(value)}</dd></div>)}
        </dl>
      </ProjectPanel>}
      <ProjectPanel title="Team">
        <ul className="space-y-2">{project.members.map(member =>
          <li key={member.profileId}>{member.profile.fullName} · {member.role?.replace('_', ' ') ?? 'Team member'}</li>)}</ul>
        {admin && <Form title="Assign or remove a team member" button="Save assignment" busy={change.isPending}
          submit={data => call(base + '/members/' + read(data, 'profileId'), { role: optional(data, 'role') ?? null, remove: data.has('remove') }, 'PUT')}>
          <Choice label="Account" name="profileId" options={(profiles.data ?? []).map(row => [row.id, row.full_name])} />
          <Choice label="Project role" name="role" optional options={ [['developer', 'Developer'], ['customer_support', 'Customer support']] } />
          <label><input type="checkbox" name="remove" /> Remove assignment</label>
        </Form>}
      </ProjectPanel>
      {(project.canManageCustomers || admin || project.customers.length > 0) && <ProjectPanel title="Customers">
        {project.customers.map(row => <div key={row.id} className="mb-3">
          {project.canManageCustomers ? <Form title={row.customer.name} button="Save customer" busy={change.isPending}
            submit={data => call(base + '/customers/' + row.id, { ...customerDetails(data), name: optional(data, 'name') }, 'PATCH')}>
            {admin && <Field label="Customer name" name="name" value={row.customer.name} />}
            {customerFields(row)}
          </Form> : <div>
            <p>{row.customer.name} ({row.status})</p>
            {row.contactEmail && <p>{row.contactEmail}</p>}
            {row.sourceReference && <p>Source {row.sourceReference}</p>}
            {row.notes && <p>{row.notes}</p>}
          </div>}
        </div>)}
        {project.canManageCustomers && <Form title="Add customer" button="Add customer" busy={change.isPending}
          submit={data => call(base + '/customers', { ...customerDetails(data), name: read(data, 'name'), customerId: optional(data, 'customerId') })}>
          <Field label="Customer name" name="name" />
          {admin && <Choice label="Or link an existing customer" name="customerId" optional options={(customers.data ?? []).map(row => [row.id, row.name])} />}
          {customerFields()}
        </Form>}
      </ProjectPanel>}
      {admin && <>
        <ProjectPanel title="Invoices">
          <ul className="mb-3 space-y-2">{project.invoices.map(invoice => <li key={invoice.id}>
            <details className="rounded border border-line p-3">
              <summary className="cursor-pointer font-semibold">
                {invoice.customerName} · Invoice {invoice.number} · Due {invoice.dueDate.slice(0, 10)} · {invoice.overdue ? 'Overdue · ' : ''}{money(invoice.outstandingCents)} outstanding
              </summary>
              <div className="mt-3 space-y-2">
                {invoice.issueDate && <p>Issued {invoice.issueDate.slice(0, 10)}</p>}
                {invoice.total && <p>{money(amountInCents(invoice.total))} total, {money(amountInCents(invoice.total) - invoice.outstandingCents)} received</p>}
                {invoice.sourceReference && <p>Source {invoice.sourceReference}</p>}
                <ul className="space-y-1">{invoice.payments?.map(payment => <li key={payment.id}>
                  {payment.transactionDate.slice(0, 10)} · {money(amountInCents(payment.amount))}
                  {payment.externalReference && <span> · {payment.externalReference}</span>}
                </li>)}</ul>
                {!project.archived && invoice.outstandingCents > 0 &&
                  <Form title="Record payment" button="Save payment" busy={change.isPending} resetKey={invoice.outstandingCents}
                    submit={data => call(base + '/entries', { kind: 'income', invoiceId: invoice.id,
                      title: 'Invoice ' + invoice.number.slice(0, 184) + ' payment', amountCents: readCents(data, 'amount'),
                      transactionDate: read(data, 'date'), sourceReference: optional(data, 'reference') })}>
                    <Field label="Payment date" name="date" type="date" />
                    <Field label="Payment USD" name="amount" type="number" value={(invoice.outstandingCents / 100).toFixed(2)} />
                    <Field label="Receipt reference" name="reference" required={false} />
                  </Form>}
              </div>
            </details>
          </li>)}</ul>
          {!project.archived && <Form title="Record an invoice" button="Save invoice" busy={change.isPending}
            submit={data => call(base + '/invoices', { projectCustomerId: read(data, 'customer'), number: read(data, 'number'),
              issueDate: read(data, 'issueDate'), dueDate: read(data, 'dueDate'), totalCents: readCents(data, 'total'), sourceReference: optional(data, 'sourceReference') })}>
            <Choice label="Customer" name="customer" options={project.customers.map(row => [row.id, row.customer.name])} />
            <Field label="Invoice number" name="number" /><Field label="Issue date" name="issueDate" type="date" />
            <Field label="Due date" name="dueDate" type="date" /><Field label="Total USD" name="total" type="number" />
            <Field label="Source reference" name="sourceReference" required={false} />
          </Form>}
        </ProjectPanel>
        <ProjectPanel title="Allocated company bills">
          {(project.overhead ?? []).length === 0 && <p className="text-muted">No company bills allocated to this project.</p>}
          <ul className="space-y-2">{project.overhead?.map(share => <li key={share.transactionId} className="flex flex-wrap items-center justify-between gap-2">
            <span>{share.transaction.title} · {share.transaction.transactionDate.slice(0, 10)} · {money(amountInCents(share.amount))}</span>
            {share.transaction.financialMonth.status === 'closed' ? <span>Closed month</span> :
              !project.archived && <button type="button" disabled={change.isPending}
                onClick={() => call(base + '/overhead/' + share.transactionId, { amountCents: 0 }, 'PUT')}>Remove allocation</button>}
          </li>)}</ul>
        </ProjectPanel>
        <ProjectPanel title="Finance entries">
          <ul className="mb-3 space-y-2">{project.entries.map(entry => <li key={entry.id}>
            <details className="rounded border border-line p-3">
              <summary className="cursor-pointer">
                {entry.title} · {money(amountInCents(entry.amount))} · {entry.transactionDate.slice(0, 10)}
                {entry.status === 'cancelled' && <span> · Reversed</span>}
              </summary>
              <div className="mt-2 space-y-2">
                <p>{formatKind(entry.transactionType)}</p>
                {entry.beneficiaryStakeholder && <p>Stakeholder {entry.beneficiaryStakeholder.displayName}</p>}
                {entry.paidByStakeholder && <p>Paid by {entry.paidByStakeholder.displayName}</p>}
                {entry.invoiceId && <p>Invoice {project.invoices.find(invoice => invoice.id === entry.invoiceId)?.number}</p>}
                {entry.distributionId && <p>Approval {project.entries.find(approval => approval.id === entry.distributionId)?.title}</p>}
                {entry.description && <p>{entry.description}</p>}
                {entry.externalReference && <p>Source {entry.externalReference}</p>}
                <ul>{entry.allocations?.map(allocation => <li key={allocation.stakeholderId}>
                  {allocation.stakeholder.displayName} · {money(amountInCents(allocation.allocatedAmount))} cost share
                </li>)}</ul>
                {entry.status !== 'cancelled' && <Form title="Reverse entry" button="Confirm reversal" busy={change.isPending}
                  submit={data => call(base + '/entries/' + entry.id + '/reverse', { reason: read(data, 'reason') })}>
                  <Field label="Reason for reversal" name="reason" />
                </Form>}
              </div>
            </details>
          </li>)}</ul>
          {!project.archived && <>
            <Form title="Post a finance entry" button="Post entry" busy={change.isPending}
              submit={data => call(base + '/entries', {
                kind, title: read(data, 'title'), amountCents: readCents(data, 'amount'), transactionDate: read(data, 'date'),
                notes: optional(data, 'notes'), sourceReference: optional(data, 'sourceReference'), stakeholderId: optional(data, 'stakeholder'),
                invoiceId: optional(data, 'invoice'), distributionId: optional(data, 'approval'),
                allocations: kind === 'expense' ? Array.from({ length: allocations }, (_, index) => ({
                  stakeholderId: read(data, 'stakeholder-' + index), amountCents: readCents(data, 'share-' + index),
                })) : [],
              })}>
              <label className="grid gap-1 text-sm">Entry type<select className={inputClass} value={kind} onChange={event => setKind(event.target.value)}>
                {kinds.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
              </select></label>
              <Field label="Description" name="title" /><Field label="Date" name="date" type="date" />
              <Field label="Amount USD" name="amount" type="number" /><Field label="Notes or funding terms" name="notes" required={false} />
              <Field label="Payment or source reference" name="sourceReference" required={false} />
              {kind === 'income' && <Choice label="Invoice" name="invoice" optional options={project.invoices.filter(row => row.outstandingCents > 0).map(row => [row.id, row.customerName + " · " + row.number + " · " + money(row.outstandingCents) + " outstanding"])} />}
              {kind !== 'income' && kind !== 'project_payout' && <Choice label={kind === 'expense' ? 'Stakeholder who paid' : 'Stakeholder'} name="stakeholder" optional={kind === 'expense'} options={options} />}
              {kind === 'project_payout' && <Choice label="Approved distribution" name="approval" options={project.approvals.map(row => [row.id, row.beneficiaryName + ' · ' + row.title + ' · ' + money(row.remainingCents) + ' remaining'])} />}
              {kind === 'expense' && <>
                {Array.from({ length: allocations }, (_, index) => <div key={index} className="grid gap-2 sm:grid-cols-2">
                  <Choice label="Charge to stakeholder" name={'stakeholder-' + index} options={options} />
                  <Field label="Cost share USD" type="number" name={'share-' + index} />
                </div>)}
                <div className="flex gap-4"><button type="button" onClick={() => setAllocations(value => value + 1)}>Add cost share</button>
                  {allocations > 0 && <button type="button" onClick={() => setAllocations(value => value - 1)}>Remove last share</button>}</div>
              </>}
            </Form>
            <Form title="Allocate a company bill" button="Save overhead allocation" busy={change.isPending}
              submit={data => call(base + '/overhead/' + read(data, 'expense'), { amountCents: readCents(data, 'amount') }, 'PUT')}>
              <div className="flex items-center gap-3" aria-label="Company expense pages">
                <button type="button" disabled={overheadPage <= 1} onClick={() => setOverheadPage(page => page - 1)}>Previous expenses</button>
                <span>Page {overheadPage} of {expenses.data?.totalPages ?? overheadPage}</span>
                <button type="button" disabled={overheadPage >= (expenses.data?.totalPages ?? overheadPage)}
                  onClick={() => setOverheadPage(page => page + 1)}>Next expenses</button>
              </div>
              <Choice key={projectId + ':' + overheadPage} label="Company expense" name="expense"
                options={(expenses.data?.data ?? []).map(row => [row.id, row.title + ' · ' + row.transactionDate.slice(0, 10) +
                  ' · ' + money(row.amountCents) + (row.allocatedCents ? ' · ' + money(row.allocatedCents) + ' assigned here' : '')])} />
              <Field label="Project share USD (0 removes it)" name="amount" type="number" />
            </Form>
          </>}
          <Form title="Project settings" button="Save project" busy={change.isPending}
            submit={data => call(base, { name: read(data, 'name'), dashboardUrl: optional(data, 'dashboardUrl') ?? null, archived: data.has('archived') }, 'PATCH')}>
            <Field label="Project name" name="name" value={project.name} />
            <Field label="Dashboard URL" name="dashboardUrl" type="url" value={project.dashboardUrl ?? ''} required={false} />
            <label><input type="checkbox" name="archived" defaultChecked={project.archived} /> Archived</label>
          </Form>
        </ProjectPanel>
      </>}
    </>}
  </div>
}
