import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import test from 'node:test'
import bcrypt from 'bcryptjs'

test('finance portal permits role-specific workflows and keeps closing balances consistent', async () => {
  const databaseUrl = process.env.TEST_DATABASE_URL
  assert.ok(databaseUrl, 'Set TEST_DATABASE_URL to a migrated, empty test schema.')
  const schema = new URL(databaseUrl).searchParams.get('schema')
  assert.match(schema ?? '', /^portal_test_[a-z0-9_]+$/, 'Use a dedicated portal_test_* schema.')
  process.env.DATABASE_URL = databaseUrl

  const { prisma } = await import('../src/repositories/database')
  const { createApp } = await import('../src/app')
  const app = createApp().listen(0, '127.0.0.1')
  await once(app, 'listening')
  const address = app.address()
  assert.ok(address && typeof address !== 'string')
  const base = 'http://127.0.0.1:' + address.port + '/api'

  async function call(path: string, status: number, method = 'GET', cookie?: string, body?: unknown) {
    const headers = new Headers()
    if (body !== undefined) headers.set('Content-Type', 'application/json')
    if (cookie) headers.set('Cookie', cookie)
    const result = await fetch(base + path, { method, body: body === undefined ? undefined : JSON.stringify(body), headers })
    const data = result.status === 204 ? undefined : await result.json()
    assert.equal(result.status, status, method + ' ' + path + ' ' + JSON.stringify(data))
    return { data, cookie: result.headers.get('set-cookie')?.split(';')[0] }
  }

  const post = (path: string, status: number, cookie?: string, body?: unknown) => call(path, status, 'POST', cookie, body)

  try {
    assert.equal(await prisma.profile.count(), 0, 'Use an empty test schema.')
    const password = randomBytes(24).toString('hex') + 'a!'
    const founderEmail = 'founder@example.test'
    await prisma.user.create({
      data: {
        email: founderEmail,
        passwordHash: await bcrypt.hash(password, 12),
        profile: { create: { fullName: 'Test Founder', role: 'admin' } },
      },
    })

    await call('/transactions', 401)
    await post('/auth/login', 401, undefined, { email: founderEmail, password: 'invalid' })
    const founder = (await post('/auth/login', 200, undefined, { email: founderEmail, password })).cookie
    assert.ok(founder)

    async function createUser(name: string) {
      const role = 'member'
      const email = name + '@example.test'
      const { data } = await post('/auth/register', 201, founder, { fullName: 'Test ' + role, email, password, role })
      const { cookie } = await post('/auth/login', 200, undefined, { email, password })
      assert.ok(cookie)
      return { cookie, id: data.userId }
    }

    const employee = await createUser('developer')
    const stakeholder = await createUser('stakeholder')
    await call('/audit', 403, 'GET', employee.cookie)
    await call('/audit', 403, 'GET', stakeholder.cookie)
    await post('/auth/register', 403, employee.cookie, {})
    const { data: party } = await post('/stakeholders', 201, founder, {
      profile_id: stakeholder.id, display_name: 'Test Stakeholder', ownership_percentage: 60, expense_share_percentage: 60,
    })
    const { data: shares } = await post('/stakeholders/split-equally', 200, founder)
    const { data: unlinked } = await call('/stakeholders/' + party.id, 200, 'PUT', founder, {
      profile_id: null, display_name: 'Test Stakeholder', ownership_percentage: 100, expense_share_percentage: 100,
    })
    assert.equal(unlinked.profile_id, null)
    await call('/financial-months', 403, 'GET', stakeholder.cookie)
    const { data: relinked } = await call('/stakeholders/' + party.id, 200, 'PUT', founder, {
      profile_id: stakeholder.id, display_name: 'Test Stakeholder', ownership_percentage: 100, expense_share_percentage: 100,
    })
    assert.equal(relinked.profile_id, stakeholder.id)
    assert.equal(Number(shares[0].expense_share_percentage), 100)

    await post('/financial-months/current', 403, employee.cookie)
    const [{ data: month }, { data: sameMonth }] = await Promise.all([
      post('/financial-months/current', 200, founder),
      post('/financial-months/current', 200, founder),
    ])
    assert.equal(month.id, sameMonth.id)
    await call('/financial-months', 403, 'GET', employee.cookie)
    await call('/financial-months/' + month.id, 403, 'GET', employee.cookie)
    await call('/financial-months', 200, 'GET', stakeholder.cookie)
    const contribution = {
      financial_month_id: month.id, transaction_type: 'capital_contribution', amount: 25,
      title: 'Test contribution', paid_by_stakeholder_id: party.id, beneficiary_stakeholder_id: party.id,
    }
    await post('/transactions', 403, stakeholder.cookie, { ...contribution, transaction_type: 'expense' })
    await post('/transactions', 201, founder, contribution)
    const { data: expense } = await post('/transactions', 201, founder, {
      financial_month_id: month.id, transaction_type: 'expense', amount: 5,
      title: 'Test expense', is_shared_expense: false,
      transaction_date: new Date(Date.UTC(month.year, month.month - 1, 1)).toISOString().slice(0, 10),
    })
    await call('/transactions/' + expense.id, 403, 'GET', stakeholder.cookie)

    const { data: alpha } = await post('/projects', 201, founder, { name: 'Alpha' })
    const { data: beta } = await post('/projects', 201, founder, { name: 'Beta' })
    const { data: gamma } = await post('/projects', 201, founder, { name: 'Gamma' })
    const project = '/projects/' + alpha.id
    await call(project + '/members/' + stakeholder.id, 204, 'PUT', founder, { role: 'developer' })
    await call('/projects/' + beta.id + '/members/' + stakeholder.id, 204, 'PUT', founder, { role: 'customer_support' })
    await call('/projects/' + gamma.id, 403, 'GET', employee.cookie)
    await post(project + '/customers', 403, stakeholder.cookie, { name: 'Restricted' })
    await post('/projects/' + beta.id + '/customers', 201, stakeholder.cookie, { name: 'Beta customer' })
    const { data: customer } = await post(project + '/customers', 201, founder, { name: 'Alpha customer' })
    const transactionDate = new Date().toISOString().slice(0, 10)
    const { data: invoice } = await post(project + '/invoices', 201, founder, {
      projectCustomerId: customer.id, number: 'A-001', issueDate: transactionDate, dueDate: transactionDate, totalCents: 10000,
    })
    const receipt = { kind: 'income', amountCents: 4000, transactionDate, title: 'Invoice receipt', invoiceId: invoice.id }
    await post(project + '/entries', 403, stakeholder.cookie, receipt)
    await post(project + '/entries', 201, founder, { ...receipt, sourceReference: 'pay-a' })
    await post(project + '/entries', 409, founder, { ...receipt, sourceReference: 'pay-a' })
    await post(project + '/entries', 201, founder, { ...receipt, amountCents: 6000, sourceReference: 'pay-b' })
    await post(project + '/entries', 409, founder, receipt)
    const { data: investor } = await post('/stakeholders', 201, founder, {
      display_name: 'External Investor', ownership_percentage: 0, expense_share_percentage: 0,
    })
    await post(project + '/entries', 201, founder, {
      kind: 'capital_contribution', amountCents: 5000, transactionDate, title: 'Investor funding', stakeholderId: investor.id,
    })
    await post(project + '/entries', 201, founder, {
      kind: 'expense', amountCents: 1000, transactionDate, title: 'Equipment',
      allocations: [{ stakeholderId: party.id, amountCents: 300 }],
    })
    const { data: distribution } = await post(project + '/entries', 201, founder, {
      kind: 'project_distribution', amountCents: 2000, transactionDate, title: 'Approved profit', stakeholderId: party.id,
    })
    await post(project + '/entries', 201, founder, {
      kind: 'project_payout', amountCents: 500, transactionDate, title: 'Profit payout', distributionId: distribution.id,
    })
    await post(project + '/entries', 409, founder, {
      kind: 'project_payout', amountCents: 1600, transactionDate, title: 'Excess payout', distributionId: distribution.id,
    })
    await call(project + '/overhead/' + expense.id, 204, 'PUT', founder, { amountCents: 200 })
    await call('/projects/' + beta.id + '/overhead/' + expense.id, 409, 'PUT', founder, { amountCents: 400 })
    const { data: view } = await call(project, 200, 'GET', stakeholder.cookie)
    assert.deepEqual(view.summary, {
      revenue: 10000, directCosts: 1000, overhead: 200, funding: 5000, fundingRepaid: 0,
      approved: 2000, paid: 500, outstanding: 0,
    })
    assert.deepEqual(view.customers, [])
    assert.deepEqual(view.entries, [])
    const { data: adminView } = await call(project, 200, 'GET', founder)
    assert.equal(adminView.invoices[0].customerName, 'Alpha customer')
    assert.equal(adminView.approvals[0].beneficiaryName, 'Test Stakeholder')
    assert.equal(adminView.approvals[0].remainingCents, 1500)
    const { data: overheadPage } = await call(project + '/overhead?page=1', 200, 'GET', founder)
    assert.equal(overheadPage.data.find((entry: { id: string }) => entry.id === expense.id).allocatedCents, 200)
    assert.equal(overheadPage.totalItems, 1)
    await call('/stakeholders/' + investor.id + '/ledger', 403, 'GET', stakeholder.cookie)

    const closePath = '/monthly-closing/' + month.id
    const { data: preview } = await call(closePath + '/preview', 200, 'GET', founder)
    assert.equal(preview.by_currency[0].withdrawals, 5)
    await post(closePath + '/close', 403, employee.cookie, {})
    await post(closePath + '/close', 200, founder, { notes: 'Integration test' })
    const { data: balances } = await call('/monthly-closing/balances/me', 200, 'GET', stakeholder.cookie)
    assert.equal(Number(balances[0].closing_balance), 37)
    await post('/transactions', 400, founder, contribution)
    await post(closePath + '/reopen', 204, founder, { reason: 'Integration test' })
    const adminProfile = await prisma.profile.findFirstOrThrow({ where: { role: 'admin' } })
    await prisma.financialTransaction.createMany({
      data: Array.from({ length: 21 }, (_, i) => ({
        financialMonthId: month.id, transactionType: 'expense', amount: 1, currencyCode: 'USD',
        transactionDate: new Date(Date.UTC(month.year, month.month - 1, 2)), title: 'Later company expense ' + i,
        createdBy: adminProfile.id, isSharedExpense: false,
      })),
    })
    const { data: olderBills } = await call(project + '/overhead?page=2', 200, 'GET', founder)
    assert.equal(olderBills.totalItems, 22)
    assert.equal(olderBills.data.find((entry: { id: string }) => entry.id === expense.id).allocatedCents, 200)
    await call(project + '/overhead/' + expense.id, 204, 'PUT', founder, { amountCents: 0 })
    await call('/transactions/' + expense.id, 204, 'DELETE', founder)
    const { data: audit } = await call('/audit?page=1&pageSize=20', 200, 'GET', founder)
    assert.ok(audit.data.some((event: { action: string }) => event.action === 'month_closed'))
    assert.ok(audit.data.some((event: { action: string }) => event.action === 'month_reopened'))

    await call('/auth/account-status', 409, 'PUT', founder, { profileId: (await prisma.profile.findFirstOrThrow({ where: { role: 'admin' } })).id, active: false })
    await post('/auth/change-password', 200, employee.cookie, {
      currentPassword: password, newPassword: randomBytes(24).toString('hex') + 'a!',
    })
    await call('/transactions', 401, 'GET', employee.cookie)
    await call('/auth/admin', 204, 'PUT', founder, { profileId: stakeholder.id })
    assert.equal(await prisma.profile.count({ where: { role: 'admin' } }), 1)
    await post('/auth/logout', 204, founder)
    await call('/transactions', 401, 'GET', founder)
    const former = (await post('/auth/login', 200, undefined, { email: founderEmail, password })).cookie
    assert.ok(former)
    await call('/transactions/' + distribution.id, 403, 'GET', former)
    const { data: formerEntries } = await call('/transactions', 200, 'GET', former)
    assert.equal(formerEntries.totalItems, 0)
  } finally {
    await new Promise<void>((resolve, reject) => app.close(error => error ? reject(error) : resolve()))
    await prisma.$disconnect()
  }
})
