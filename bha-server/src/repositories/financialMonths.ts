import { MonthStatus } from '@prisma/client'
import { prisma } from './database'

export function listMonths() {
  return prisma.financialMonth.findMany({ orderBy: [{ year: 'desc' }, { month: 'desc' }] })
}

export function findMonth(id: string) {
  return prisma.financialMonth.findUnique({ where: { id } })
}

export async function insertMonth(year: number, month: number) {
  const insertion = await prisma.financialMonth.createMany({
    data: { year, month, status: MonthStatus.open },
    skipDuplicates: true,
  })
  const row = await prisma.financialMonth.findUniqueOrThrow({ where: { year_month: { year, month } } })
  return { row, inserted: insertion.count === 1 }
}
