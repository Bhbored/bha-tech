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
