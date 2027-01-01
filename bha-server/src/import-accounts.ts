import { PrismaClient } from '@prisma/client'

const sourceUrl = process.env.ACCOUNT_SOURCE_DATABASE_URL
const targetUrl = process.env.DATABASE_URL
const adminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase()
if (!sourceUrl || !targetUrl || !adminEmail) {
  throw new Error('Set ACCOUNT_SOURCE_DATABASE_URL, DATABASE_URL, and INITIAL_ADMIN_EMAIL.')
}

function location(value: string) {
  const url = new URL(value)
  return [url.hostname, url.port || '5432', url.pathname, url.searchParams.get('schema') || 'public'].join('/')
}
if (location(sourceUrl) === location(targetUrl)) throw new Error('Use a separate destination database.')

const source = new PrismaClient({ datasourceUrl: sourceUrl })
const target = new PrismaClient({ datasourceUrl: targetUrl })
type LegacyAccount = {
  id: string; email: string; password_hash: string; active: boolean
  full_name: string | null; contact_email: string | null; avatar_url: string | null
}

try {
  const rows = await source.$queryRaw<LegacyAccount[]>`
    SELECT u.id, u.email, u.password_hash,
           u.is_active AND COALESCE(p.is_active, false) AS active,
           p.full_name, p.email AS contact_email, p.avatar_url
    FROM users u LEFT JOIN profiles p ON p.id = u.id
  `
  if (!rows.some(row => row.email.toLowerCase() === adminEmail && row.active)) {
    throw new Error('The designated admin must have an active account and profile in the source.')
  }
  await target.$transaction(async tx => {
    if (await tx.user.count()) throw new Error('The destination must have no accounts.')
    for (const row of rows) {
      await tx.user.create({ data: {
        id: row.id, email: row.email, passwordHash: row.password_hash, isActive: row.active,
        profile: { create: {
          fullName: row.full_name ?? row.email, avatarUrl: row.avatar_url,
          contactEmail: row.contact_email?.toLowerCase() === row.email.toLowerCase() ? null : row.contact_email,
          role: row.email.toLowerCase() === adminEmail ? 'admin' : 'member',
        } },
      } })
    }
  }, { isolationLevel: 'Serializable', timeout: 30000 })
  console.info('Imported %d accounts. Existing sessions were left in the source.', rows.length)
} finally {
  await Promise.all([source.$disconnect(), target.$disconnect()])
}
