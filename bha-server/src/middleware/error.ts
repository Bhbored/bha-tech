import { Prisma } from '@prisma/client'
import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'
import { AppError } from '../domain/errors'

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)
  if (error instanceof AppError) return res.status(error.status).json({ message: error.message })
  if (error instanceof ZodError) return res.status(400).json({ message: error.issues[0]?.message })
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (['P2002', 'P2003', 'P2034'].includes(error.code)) {
      return res.status(409).json({ message: 'The record conflicts with current data. Refresh and try again.' })
    }
    if (['P2000', 'P2006', 'P2020'].includes(error.code)) {
      return res.status(400).json({ message: 'A field has an invalid value.' })
    }
    if (error.code === 'P2025') return res.status(404).json({ message: 'Record not found.' })
  }
  if (error instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ message: 'A field has an invalid value.' })
  }
  if (error?.status === 400 || error?.status === 413) {
    return res.status(error.status).json({ message: 'Invalid request body.' })
  }
  console.error(error)
  return res.status(500).json({ message: 'Unexpected server error.' })
}
