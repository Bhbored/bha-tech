import type { RequestHandler } from 'express'

const methods = ['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE']
const headers = ['content-type']

export function websiteCors(): RequestHandler {
  const origins = new Set(
    (process.env.WEBSITE_ORIGINS ?? '').split(',').map(origin => origin.trim()).filter(Boolean),
  )
  return (req, res, next) => {
    res.vary('Origin')
    const origin = req.get('Origin')
    const requestedMethod = req.get('Access-Control-Request-Method')
    const preflight = req.method === 'OPTIONS' && Boolean(requestedMethod)
    if (preflight) {
      res.vary('Access-Control-Request-Method')
      res.vary('Access-Control-Request-Headers')
    }
    if (!origin || origin === 'null' || origin === '*' || !origins.has(origin)) {
      if (preflight) res.sendStatus(403)
      else next()
      return
    }

    if (!preflight) {
      res.set('Access-Control-Allow-Origin', origin)
      next()
      return
    }

    const requestedHeaders = (req.get('Access-Control-Request-Headers') ?? '')
      .split(',').map(header => header.trim().toLowerCase()).filter(Boolean)
    if (!methods.includes(requestedMethod ?? '') || requestedHeaders.some(header => !headers.includes(header))) {
      res.sendStatus(403)
      return
    }

    res.set('Access-Control-Allow-Origin', origin)
    res.set('Access-Control-Allow-Methods', methods.join(', '))
    res.set('Access-Control-Allow-Headers', 'Content-Type')
    res.status(204).end()
  }
}
