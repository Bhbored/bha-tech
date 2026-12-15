import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { cookieName, sessionCookie, sessionToken } from '../middleware/auth'
import { revokeSession } from '../repositories/sessions'
import { resolveSession, sessionDuration, signIn } from '../services/session'
import { jsonBody } from './request'

const router = Router()
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Try again later.' },
})

router.get('/auth/session', async (req, res) => {
  res.json({ user: await resolveSession(sessionToken(req)) })
})

router.post('/auth/login', loginLimit, async (req, res) => {
  const { token, user } = await signIn(jsonBody(req))
  const previous = sessionToken(req)
  if (previous) await revokeSession(previous)
  res.cookie(cookieName, token, { ...sessionCookie, maxAge: sessionDuration })
  res.json({ user })
})

router.post('/auth/logout', async (req, res) => {
  const token = sessionToken(req)
  if (token) await revokeSession(token)
  res.clearCookie(cookieName, sessionCookie).sendStatus(204)
})

export default router
