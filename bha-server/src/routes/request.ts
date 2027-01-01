import type { Request, Response } from 'express'
import { z } from 'zod'
import { AppError } from '../domain/errors'
import type { SessionUser } from 'bha-shared'
import { getStakeholderIdForUser } from '../services/stakeholder'

export function currentUser(res: Response): SessionUser {
  if (!res.locals.user) throw new AppError('Sign in to continue.', 401)
  return res.locals.user
}

export async function requireFinanceAccess(user: SessionUser) {
  if (user.role !== 'admin' && !await getStakeholderIdForUser(user.id)) {
    throw new AppError('Finance access required.', 403)
  }
}

export function jsonBody(req: Request) {
  const body = req.body ?? {}
  if (typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Expected a JSON object.')
  }
  return body
}

export function routeId(req: Request, key: string) {
  return z.string().uuid().parse(req.params[key])
}

export function searchParams(req: Request) {
  return new URL(req.originalUrl, 'http://internal').searchParams
}
