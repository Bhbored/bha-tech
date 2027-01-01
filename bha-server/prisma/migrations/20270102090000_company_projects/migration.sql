BEGIN;
LOCK TABLE "users", "profiles" IN SHARE ROW EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "users") OR EXISTS (SELECT 1 FROM "profiles") THEN
    RAISE EXCEPTION 'Company portal migration requires an empty account database. Migrate a fresh database, then run db:import-accounts to retain legacy accounts.';
  END IF;
END;
$$;

-- CreateEnum
CREATE TYPE "ProjectRole" AS ENUM ('developer', 'customer_support');

-- AlterEnum
CREATE TYPE "AppRole_new" AS ENUM ('admin', 'member');
ALTER TABLE "profiles" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "profiles" ALTER COLUMN "role" TYPE "AppRole_new" USING ('member'::"AppRole_new");
ALTER TYPE "AppRole" RENAME TO "AppRole_old";
ALTER TYPE "AppRole_new" RENAME TO "AppRole";
DROP TYPE "AppRole_old";
ALTER TABLE "profiles" ALTER COLUMN "role" SET DEFAULT 'member';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "TransactionType" ADD VALUE 'project_distribution';
ALTER TYPE "TransactionType" ADD VALUE 'project_payout';
ALTER TYPE "TransactionType" ADD VALUE 'funding_repayment';

-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "operation_id" UUID,
ADD COLUMN     "project_id" UUID;

-- AlterTable
UPDATE "users" u SET "is_active" = u."is_active" AND p."is_active"
FROM "profiles" p WHERE p."id" = u."id";
ALTER TABLE "profiles" RENAME COLUMN "email" TO "contact_email";
UPDATE "profiles" p SET "contact_email" = NULL FROM "users" u
WHERE p."id" = u."id" AND lower(p."contact_email") = lower(u."email");
ALTER TABLE "profiles" DROP COLUMN "is_active";
CREATE UNIQUE INDEX "profiles_single_admin" ON "profiles" ("role") WHERE "role" = 'admin';

-- AlterTable
ALTER TABLE "stakeholders" ALTER COLUMN "profile_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "distribution_id" UUID,
ADD COLUMN     "invoice_id" UUID,
ADD COLUMN     "project_id" UUID;

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "dashboard_url" TEXT,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_members" (
    "project_id" UUID NOT NULL,
    "profile_id" UUID NOT NULL,
    "role" "ProjectRole",

    CONSTRAINT "project_members_pkey" PRIMARY KEY ("project_id","profile_id")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_customers" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "contact_email" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "notes" TEXT,
    "source_reference" TEXT,

    CONSTRAINT "project_customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" UUID NOT NULL,
    "project_customer_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "issue_date" DATE NOT NULL,
    "due_date" DATE NOT NULL,
    "total" DECIMAL(14,2) NOT NULL,
    "source_reference" TEXT,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_overhead" (
    "transaction_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "project_overhead_pkey" PRIMARY KEY ("transaction_id","project_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "projects_name_key" ON "projects"("name");

-- CreateIndex
CREATE INDEX "project_members_profile_id_idx" ON "project_members"("profile_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_customers_project_id_customer_id_key" ON "project_customers"("project_id", "customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_customers_project_id_source_reference_key" ON "project_customers"("project_id", "source_reference");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_project_customer_id_number_key" ON "invoices"("project_customer_id", "number");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_project_customer_id_source_reference_key" ON "invoices"("project_customer_id", "source_reference");

-- CreateIndex
CREATE INDEX "project_overhead_project_id_idx" ON "project_overhead"("project_id");

-- CreateIndex
CREATE INDEX "audit_logs_project_id_created_at_idx" ON "audit_logs"("project_id", "created_at");

-- CreateIndex
CREATE INDEX "transactions_project_id_financial_month_id_idx" ON "transactions"("project_id", "financial_month_id");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_project_id_external_reference_key" ON "transactions"("project_id", "external_reference");

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_distribution_id_fkey" FOREIGN KEY ("distribution_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_customers" ADD CONSTRAINT "project_customers_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_customers" ADD CONSTRAINT "project_customers_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_project_customer_id_fkey" FOREIGN KEY ("project_customer_id") REFERENCES "project_customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_overhead" ADD CONSTRAINT "project_overhead_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_overhead" ADD CONSTRAINT "project_overhead_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
