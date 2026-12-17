/** Positive balance: company owes stakeholder. Negative: stakeholder owes company. Never combine currencies. */
export function describeBalance(name: string, amount: number, currency: string) {
  const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(Math.abs(amount))
  if (amount > 0) return `Company owes ${name} ${formatted}`
  if (amount < 0) return `${name} owes the company ${formatted}`
  return `${name} is settled`
}
