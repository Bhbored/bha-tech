import { MonthStatus, type Prisma } from '@prisma/client'

export async function recordClosing(
  db: Prisma.TransactionClient,
  { id, monthId, actorId, notes, balances }: {
    id: string
    monthId: string
    actorId: string
    notes: string | null
    balances: Prisma.MonthlyStakeholderBalanceUncheckedCreateWithoutMonthlyClosingInput[]
  },
) {
  await db.monthlyClosing.create({
    data: {
      id,
      financialMonthId: monthId,
      closedBy: actorId,
      notes,
      balances: { create: balances },
    },
  })
  await db.financialMonth.update({
    where: { id: monthId },
    data: { status: MonthStatus.closed, closedAt: new Date(), closedBy: actorId, closingNotes: notes },
  })
}

export async function removeClosing(db: Prisma.TransactionClient, monthId: string, actorId: string) {
  await db.monthlyClosing.deleteMany({ where: { financialMonthId: monthId } })
  await db.financialMonth.update({
    where: { id: monthId },
    data: {
      status: MonthStatus.open,
      closedAt: null,
      closedBy: null,
      reopenedAt: new Date(),
      reopenedBy: actorId,
      closingNotes: null,
    },
  })
}
