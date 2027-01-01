import { formatUtcDate } from 'bha-shared'
import type {
  AuditLog,
  ExpenseAllocation,
  FinancialMonth,
  FinancialTransaction,
  MonthlyStakeholderBalance,
  Profile,
  Stakeholder,
} from '@prisma/client'
import { Decimal } from '@prisma/client/runtime/library'

function d(value: Decimal | number | null | undefined): number {
  if (value == null) return 0
  return typeof value === 'number' ? value : Number(value)
}

function iso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null
}

function dateOnly(value: Date | null | undefined): string | null {
  if (!value) return null
  return formatUtcDate(value)
}

export function serializeProfile(p: Profile & { user: { email: string; isActive: boolean } }) {
  return {
    id: p.id,
    full_name: p.fullName,
    email: p.contactEmail ?? p.user.email,
    role: p.role,
    avatar_url: p.avatarUrl,
    is_active: p.user.isActive,
    created_at: p.createdAt.toISOString(),
    updated_at: p.updatedAt.toISOString(),
  }
}

export function serializeStakeholder(s: Stakeholder) {
  return {
    id: s.id,
    profile_id: s.profileId,
    display_name: s.displayName,
    ownership_percentage: d(s.ownershipPercentage),
    expense_share_percentage: d(s.expenseSharePercentage),
    joined_on: dateOnly(s.joinedOn)!,
    left_on: dateOnly(s.leftOn),
    is_active: s.isActive,
    notes: s.notes,
    created_at: s.createdAt.toISOString(),
    updated_at: s.updatedAt.toISOString(),
  }
}

export function serializeFinancialMonth(m: FinancialMonth) {
  return {
    id: m.id,
    year: m.year,
    month: m.month,
    status: m.status,
    opened_at: m.openedAt.toISOString(),
    closed_at: iso(m.closedAt),
    closed_by: m.closedBy,
    reopened_at: iso(m.reopenedAt),
    reopened_by: m.reopenedBy,
    closing_notes: m.closingNotes,
    created_at: m.createdAt.toISOString(),
    updated_at: m.updatedAt.toISOString(),
  }
}

export function serializeTransaction(t: FinancialTransaction) {
  return {
    id: t.id,
    financial_month_id: t.financialMonthId,
    project_id: t.projectId,
    transaction_type: t.transactionType,
    status: t.status,
    amount: d(t.amount),
    currency_code: t.currencyCode,
    paid_by_stakeholder_id: t.paidByStakeholderId,
    beneficiary_stakeholder_id: t.beneficiaryStakeholderId,
    created_by: t.createdBy,
    transaction_date: dateOnly(t.transactionDate)!,
    title: t.title,
    description: t.description,
    category: t.category,
    receipt_path: t.receiptPath,
    external_reference: t.externalReference,
    is_shared_expense: t.isSharedExpense,
    created_at: t.createdAt.toISOString(),
    updated_at: t.updatedAt.toISOString(),
    deleted_at: iso(t.deletedAt),
  }
}

export function serializeAllocation(a: ExpenseAllocation) {
  return {
    id: a.id,
    transaction_id: a.transactionId,
    stakeholder_id: a.stakeholderId,
    allocation_percentage: d(a.allocationPercentage),
    allocated_amount: d(a.allocatedAmount),
    created_at: a.createdAt.toISOString(),
  }
}

export function serializeBalance(b: MonthlyStakeholderBalance) {
  return {
    id: b.id,
    monthly_closing_id: b.monthlyClosingId,
    stakeholder_id: b.stakeholderId,
    currency_code: b.currencyCode,
    expenses_paid: d(b.expensesPaid),
    expense_liability: d(b.expenseLiability),
    capital_contributed: d(b.capitalContributed),
    reimbursements_received: d(b.reimbursementsReceived),
    withdrawals_received: d(b.withdrawalsReceived),
    settlements_paid: d(b.settlementsPaid),
    settlements_received: d(b.settlementsReceived),
    income_attributed: d(b.incomeAttributed),
    adjustments_net: d(b.adjustmentsNet),
    opening_balance: d(b.openingBalance),
    period_net_change: d(b.periodNetChange),
    closing_balance: d(b.closingBalance),
    created_at: b.createdAt.toISOString(),
  }
}

export function serializeAuditLog(l: AuditLog & { project?: { name: string } | null; actorProfile?: { fullName: string } | null }) {
  return {
    id: l.id,
    actor_profile_id: l.actorProfileId,
    actor_name: l.actorProfile?.fullName ?? null,
    project_id: l.projectId,
    project_name: l.project?.name ?? null,
    operation_id: l.operationId,
    action: l.action,
    entity_type: l.entityType,
    entity_id: l.entityId,
    old_values: l.oldValues,
    new_values: l.newValues,
    created_at: l.createdAt.toISOString(),
  }
}
