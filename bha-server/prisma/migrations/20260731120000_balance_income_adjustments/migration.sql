-- AlterTable
ALTER TABLE "monthly_stakeholder_balances" ADD COLUMN "income_attributed" DECIMAL(14,2) NOT NULL DEFAULT 0;
ALTER TABLE "monthly_stakeholder_balances" ADD COLUMN "adjustments_net" DECIMAL(14,2) NOT NULL DEFAULT 0;
