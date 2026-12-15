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
        profile: { create: { email: founderEmail, fullName: 'Test Founder', role: 'cofounder' } },
      },
    })

    await call('/transactions', 401)
    await post('/auth/login', 401, undefined, { email: founderEmail, password: 'invalid' })
    const founder = (await post('/auth/login', 200, undefined, { email: founderEmail, password })).cookie
    assert.ok(founder)

    async function createUser(role: 'employee' | 'stakeholder') {
      const email = role + '@example.test'
      const { data } = await post('/auth/register', 201, founder, { fullName: 'Test ' + role, email, password, role })
      const { cookie } = await post('/auth/login', 200, undefined, { email, password })
      assert.ok(cookie)
      return { cookie, id: data.userId }
    }

    const employee = await createUser('employee')
    const stakeholder = await createUser('stakeholder')
    await call('/audit', 200, 'GET', employee.cookie)
    await call('/audit', 403, 'GET', stakeholder.cookie)
    await post('/auth/register', 403, employee.cookie, {})
    const { data: party } = await post('/stakeholders', 201, founder, {
      profile_id: stakeholder.id, display_name: 'Test Stakeholder', ownership_percentage: 60, expense_share_percentage: 60,
    })
    const { data: shares } = await post('/stakeholders/split-equally', 200, founder)
    assert.equal(Number(shares[0].expense_share_percentage), 100)

    await post('/financial-months/current', 403, employee.cookie)
    const [{ data: month }, { data: sameMonth }] = await Promise.all([
      post('/financial-months/current', 200, founder),
      post('/financial-months/current', 200, founder),
    ])
    assert.equal(month.id, sameMonth.id)
    const contribution = {
      financial_month_id: month.id, transaction_type: 'capital_contribution', amount: 25,
      title: 'Test contribution', paid_by_stakeholder_id: party.id, beneficiary_stakeholder_id: party.id,
    }
    await post('/transactions', 403, stakeholder.cookie, { ...contribution, transaction_type: 'expense' })
    await post('/transactions', 201, stakeholder.cookie, contribution)
    const { data: expense } = await post('/transactions', 201, employee.cookie, {
      financial_month_id: month.id, transaction_type: 'expense', amount: 5,
      title: 'Test expense', is_shared_expense: false,
    })
    await call('/transactions/' + expense.id, 403, 'GET', stakeholder.cookie)

    const closePath = '/monthly-closing/' + month.id
    await call(closePath + '/preview', 200, 'GET', founder)
    await post(closePath + '/close', 403, employee.cookie, {})
    await post(closePath + '/close', 200, founder, { notes: 'Integration test' })
    const { data: balances } = await call('/monthly-closing/balances/me', 200, 'GET', stakeholder.cookie)
    assert.equal(Number(balances[0].closing_balance), 25)
    await post('/transactions', 400, founder, contribution)
    await post(closePath + '/reopen', 204, founder, { reason: 'Integration test' })
    await call('/transactions/' + expense.id, 204, 'DELETE', employee.cookie)
    const { data: audit } = await call('/audit?page=1&pageSize=20', 200, 'GET', founder)
    assert.ok(audit.data.some((event: { action: string }) => event.action === 'month_closed'))
    assert.ok(audit.data.some((event: { action: string }) => event.action === 'month_reopened'))

    await post('/auth/change-password', 200, employee.cookie, {
      currentPassword: password, newPassword: randomBytes(24).toString('hex') + 'a!',
    })
    await call('/transactions', 401, 'GET', employee.cookie)
    await post('/auth/logout', 204, founder)
    await call('/transactions', 401, 'GET', founder)
  } finally {
    await new Promise<void>((resolve, reject) => app.close(error => error ? reject(error) : resolve()))
    await prisma.$disconnect()
  }
})
