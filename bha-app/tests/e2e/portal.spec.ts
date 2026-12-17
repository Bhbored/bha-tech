import { expect, test } from "@playwright/test";
import type { Session } from "bha-shared";

test("portal redirects signed-out users and returns them to the requested screen", async ({ page }) => {
  let session: Session = { user: null };
  const employee = { id: "employee", name: "Test Employee", email: "employee@example.test", role: "employee" } as const;

  await page.route("**/api/auth/session", route => route.fulfill({ json: session }));
  await page.route("**/api/auth/login", async route => {
    session = { user: employee };
    await route.fulfill({ json: session });
  });
  await page.route("**/api/financial-months", route => route.fulfill({ json: [] }));
  await page.route("**/api/stakeholders?*", route => route.fulfill({ json: [] }));

  await page.goto("/portal/transactions?tab=ledger");
  await expect(page).toHaveURL(/\/login\?next=/);
  await expect(page.getByRole("heading", { name: "Sign in to Finance" })).toBeVisible();
  await page.getByLabel("Email").fill(employee.email);
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/portal\/transactions\?tab=ledger$/);
  await expect(page.getByRole("heading", { name: "Transactions", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Portal" }).getByRole("link", { name: "Users" })).toHaveCount(0);

  await page.goto("/portal/users");
  await expect(page.getByRole("alert")).toHaveText("Your account does not have access to this page.");
});

test("the internal sign-in page can be opened directly", async ({ page }) => {
  await page.route("**/api/auth/session", route => route.fulfill({ json: { user: null } }));
  await page.goto("/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toHaveAttribute("type", "password");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
});

test("shared pagination navigates the audit log", async ({ page }) => {
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({
      json: { user: { id: "employee", name: "Employee", email: "employee@example.test", role: "employee" } },
    }),
  );
  await page.route("**/api/audit?*", (route) => {
    const currentPage = Number(new URL(route.request().url()).searchParams.get("page"));
    return route.fulfill({
      json: {
        data: [{
          id: String(currentPage),
          action: "insert",
          entity_type: "transactions",
          entity_id: "transaction-page-" + currentPage,
          created_at: "2026-01-01T00:00:00Z",
        }],
        currentPage,
        pageSize: 10,
        totalItems: 11,
        totalPages: 2,
      },
    });
  });
  await page.goto("/portal/audit");
  const previous = page.getByRole("button", { name: "Previous page" });
  const next = page.getByRole("button", { name: "Next page" });
  await expect(page.getByText("Page 1 / 2")).toBeVisible();
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(page.getByText("transaction-page-2")).toBeVisible();
  await expect(next).toBeDisabled();
  await previous.click();
  await expect(page.getByText("transaction-page-1")).toBeVisible();
});
