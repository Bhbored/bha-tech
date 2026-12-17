import type { Stakeholder } from '../interfaces/finance'

export function percentageTotals(stakeholders: readonly Stakeholder[]) {
  return stakeholders
    .filter((s) => s.is_active)
    .reduce(
      (acc, s) => ({
        ownership: acc.ownership + Number(s.ownership_percentage),
        expense: acc.expense + Number(s.expense_share_percentage),
        expenseShare: acc.expenseShare + Number(s.expense_share_percentage),
      }),
      { ownership: 0, expense: 0, expenseShare: 0 },
    )
}

function round2(value: number) {
  return Math.round(value * 100) / 100
}

/** Remaining % so active stakeholders can still sum toward 100. */
export function remainingPercentages(
  stakeholders: readonly Stakeholder[],
  excludeId?: string,
): { ownership: number; expenseShare: number } {
  const active = stakeholders.filter((s) => s.is_active && s.id !== excludeId)
  const totals = percentageTotals(active)
  return {
    ownership: Math.max(0, round2(100 - totals.ownership)),
    expenseShare: Math.max(0, round2(100 - totals.expenseShare)),
  }
}

export function sharesAreComplete(stakeholders: readonly Stakeholder[], tolerance = 0.01) {
  const totals = percentageTotals(stakeholders)
  return (
    Math.abs(totals.ownership - 100) <= tolerance && Math.abs(totals.expenseShare - 100) <= tolerance
  )
}
