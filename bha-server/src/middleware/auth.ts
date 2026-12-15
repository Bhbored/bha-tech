import type { Request, RequestHandler } from 'express'
import { AppError } from '../domain/errors'
import { resolveSession } from '../services/session'

export const cookieName = 'bha_portal'
export const sessionCookie = {
  path: '/',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
} as const

export function sessionToken(req: Request) {
  return req.get('cookie')?.split(';').map(part => part.trim())
    .find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
}

export const requireSession: RequestHandler = async (req, res, next) => {
  res.locals.user = await resolveSession(sessionToken(req))
  if (!res.locals.user) throw new AppError('Sign in to continue.', 401)
  next()
}

export const sameOriginWrites: RequestHandler = (req, _res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('origin')
    const expected = process.env.PORTAL_ORIGIN
    const localOrigins = ['127.0.0.1', 'localhost'].flatMap(host =>
      [process.env.PORT ?? '4300', '5173', '4173'].map(port => `http://${host}:${port}`),
    )
    if (origin && !(expected ? origin === expected : localOrigins.includes(origin))) {
      throw new AppError('Request origin is not allowed.', 403)
    }
    if (req.get('sec-fetch-site') === 'cross-site') throw new AppError('Request origin is not allowed.', 403)
  }
  next()
}
