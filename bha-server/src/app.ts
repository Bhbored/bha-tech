import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import helmet from 'helmet'
import { requireSession, sameOriginWrites } from './middleware/auth'
import { websiteCors } from './middleware/cors'
import { errorHandler } from './middleware/error'
import audit from './routes/audit'
import projects from './routes/projects'
import auth from './routes/auth'
import months from './routes/financial-months'
import closing from './routes/monthly-closing'
import profiles from './routes/profiles'
import session from './routes/session'
import stakeholders from './routes/stakeholders'
import transactions from './routes/transactions'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use(helmet({
    strictTransportSecurity: process.env.NODE_ENV === 'production',
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null } },
  }))
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.use('/api', websiteCors())
  app.get('/api/health', (_req, res) => { res.json({ status: 'ok' }) })
  app.use('/api', sameOriginWrites, express.json({ limit: '64kb' }), session)
  app.use('/api', requireSession, projects, auth, profiles, stakeholders, months, transactions, closing, audit)
  app.use('/api', (_req, res) => { res.status(404).json({ message: 'Endpoint not found.' }) })

  const client = fileURLToPath(new URL('../../bha-app/dist/', import.meta.url))
  if (existsSync(client)) {
    app.use(express.static(client))
    app.get('/{*path}', (_req, res) => {
      res.sendFile('index.html', { root: client })
    })
  }

  app.use(errorHandler)
  return app
}
