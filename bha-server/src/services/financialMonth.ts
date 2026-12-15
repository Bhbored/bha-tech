import { AppError } from '../domain/errors'
import { findMonth, insertMonth, listMonths } from '../repositories/financialMonths'
import { serializeFinancialMonth } from '../repositories/serializers'

export async function getAllFinancialMonths() {
  return (await listMonths()).map(serializeFinancialMonth)
}

export async function getFinancialMonthById(id: string) {
  const month = await findMonth(id)
  return month ? serializeFinancialMonth(month) : null
}

export async function createFinancialMonth(year: number, month: number) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || year < 2020 || year > 2200 || month < 1 || month > 12) {
    throw new AppError('Invalid year or month.')
  }

  const { row, inserted } = await insertMonth(year, month)
  if (!inserted) {
    throw new AppError(`Financial month ${year}-${String(month).padStart(2, '0')} already exists.`, 409)
  }
  return serializeFinancialMonth(row)
}

export async function getOrCreateCurrentFinancialMonth() {
  const now = new Date()
  const { row } = await insertMonth(now.getUTCFullYear(), now.getUTCMonth() + 1)
  return serializeFinancialMonth(row)
}
