import { expect, test } from "@playwright/test";
import type { Session } from "bha-shared";

test("portal redirects signed-out users and returns them to the requested screen", async ({ page }) => {
  let session: Session = { user: null };
  const employee = { id: "employee", name: "Test Employee", email: "employee@example.test", role: "member" } as const;

  await page.route("**/api/auth/session", route => route.fulfill({ json: session }));
  await page.route("**/api/auth/login", async route => {
    session = { user: employee };
    await route.fulfill({ json: session });
  });
  await page.route("**/api/projects", route => route.fulfill({ json: [] }));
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
      json: { user: { id: "admin", name: "Admin", email: "admin@example.test", role: "admin" } },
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

test("a stakeholder retains financial summaries while supporting project customers", async ({ page }) => {
  await page.route("**/api/auth/session", route => route.fulfill({ json: {
    user: { id: "member", name: "Team member", email: "member@example.test", role: "member", hasFinanceAccess: true },
  } }));
  const project = { id: "alpha", name: "Alpha", archived: false, dashboardUrl: null };
  await page.route("**/api/projects", route => route.fulfill({ json: [project] }));
  await page.route("**/api/projects/alpha", route => route.fulfill({ json: {
    ...project, members: [{ profileId: "member", role: "customer_support", profile: { fullName: "Team member" } }],
    customers: [], invoices: [], entries: [], canManageCustomers: true,
    summary: { revenue: 10000, directCosts: 1000, overhead: 200, funding: 5000, fundingRepaid: 0, approved: 2000, paid: 500, outstanding: 0 },
  } }));
  await page.goto("/portal/projects");
  await page.getByRole("link", { name: "Alpha" }).click();
  await expect(page.getByRole("heading", { name: "Alpha" })).toBeVisible();
  await expect(page.getByText("$100.00")).toBeVisible();
  await expect(page.locator("summary").getByText("Add customer", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Finance entries" })).toHaveCount(0);
});

test("project finance identifies invoices and approvals and can pick an older company bill", async ({ page }) => {
  const project = { id: "alpha", name: "Alpha", archived: false, dashboardUrl: null };
  await page.route("**/api/auth/session", route => route.fulfill({ json: {
    user: { id: "admin", name: "Admin", email: "admin@example.test", role: "admin" },
  } }));
  let northOutstanding = 1200;
  await page.route("**/api/projects/alpha/entries", async route => {
    const body = route.request().postDataJSON();
    expect(body.title.length).toBeLessThanOrEqual(200);
    expect(body.amountCents).toBe(500);
    northOutstanding -= body.amountCents;
    await route.fulfill({ status: 201, json: {} });
  });
  await page.route("**/api/projects", route => route.fulfill({ json: [project] }));
  await page.route("**/api/projects/alpha", route => route.fulfill({ json: {
    ...project, members: [], customers: [], entries: [], canManageCustomers: true, summary: null,
    invoices: [
      { id: "one", customerName: "North", number: "001" + "x".repeat(197), dueDate: "2027-01-01", outstandingCents: northOutstanding,
        total: "20", payments: [{ id: "pay-1", transactionDate: "2027-01-01", amount: "8", externalReference: "north-receipt" }] },
      { id: "two", customerName: "South", number: "001", dueDate: "2027-01-01", outstandingCents: 900 },
    ],
    approvals: [
      { id: "p1", beneficiaryName: "Ada", title: "December profit", remainingCents: 300 },
      { id: "p2", beneficiaryName: "Sam", title: "December profit", remainingCents: 700 },
    ],
  } }));
  for (const path of ["profiles", "stakeholders?*", "customers"]) {
    await page.route("**/api/" + path, route => route.fulfill({ json: [] }));
  }
  await page.route("**/api/projects/alpha/overhead?page=*", route => {
    const older = new URL(route.request().url()).searchParams.get("page") === "2";
    return route.fulfill({ json: { totalPages: 2, data: [{
      id: older ? "old" : "new", title: older ? "Older bill" : "New bill",
      transactionDate: "2027-01-01", amountCents: 1500, allocatedCents: older ? 200 : 0,
    }] } });
  });
  await page.route("**/api/projects/alpha/customers", route => route.fulfill({ status: 201, json: {} }));
  await page.goto("/portal/projects/alpha");
  await page.getByText(/North .* Invoice 001/).click();
  await expect(page.getByText("$20.00 total, $8.00 received")).toBeVisible();
  await expect(page.getByText(/north-receipt/)).toBeVisible();
  const northInvoice = page.locator("details").filter({ has: page.getByText(/North .* Invoice 001/) }).first();
  await northInvoice.locator("summary").getByText("Record payment", { exact: true }).click();
  await expect(page.getByRole("spinbutton", { name: "Payment USD" })).toHaveValue("12.00");
  await page.getByRole("spinbutton", { name: "Payment USD" }).fill("5.00");
  await page.getByRole("textbox", { name: "Receipt reference" }).fill("receipt-new");
  await northInvoice.locator('input[name="date"]').fill("2027-01-01");
  await page.getByRole("button", { name: "Save payment" }).click();
  await expect(page.getByRole("spinbutton", { name: "Payment USD" })).toHaveValue("7.00");
  await expect(page.getByRole("textbox", { name: "Receipt reference" })).toHaveValue("");
  await expect(northInvoice.locator('input[name="date"]')).toHaveValue("");

  await page.getByText("Post a finance entry", { exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Invoice", exact: true }).locator("option[value=two]")).toHaveText(/South .* 001 .* \$9.00/);
  await page.getByLabel("Entry type").selectOption("project_payout");
  await expect(page.getByRole("combobox", { name: "Approved distribution" }).locator("option[value=p2]")).toHaveText(/Sam .* December profit .* \$7.00 remaining/);
  await page.getByText("Allocate a company bill", { exact: true }).click();
  await page.getByRole("button", { name: "Next expenses" }).click();
  await expect(page.getByRole("combobox", { name: "Company expense" }).locator("option[value=old]")).toHaveText(/Older bill .* \$2.00 assigned here/);
  await page.locator("summary").getByText("Add customer", { exact: true }).click();
  await page.getByLabel("Customer name").fill("East");
  await page.getByRole("textbox", { name: "Source reference", exact: true }).fill("source-123");
  const submitted = page.waitForRequest(request => request.method() === "POST" && request.url().endsWith("/projects/alpha/customers"));
  await page.getByRole("button", { name: "Add customer", exact: true }).click();
  expect((await submitted).postDataJSON()).toMatchObject({ sourceReference: "source-123" });
});

test("stakeholder edit shows a disabled linked account and sends changes only when selected", async ({ page }) => {
  const row = { id: "stake-1", profile_id: "disabled-1", display_name: "North Partner", ownership_percentage: 100,
    expense_share_percentage: 100, joined_on: "2027-01-01", is_active: true, notes: null };
  await page.route("**/api/auth/session", route => route.fulfill({ json: {
    user: { id: "admin", name: "Admin", email: "admin@example.test", role: "admin" },
  } }));
  await page.route("**/api/profiles", route => route.fulfill({ json: [
    { id: "disabled-1", full_name: "Disabled account", email: "disabled@example.test", is_active: false },
  ] }));
  await page.route("**/api/stakeholders?*", route => route.fulfill({ json: [row] }));
  await page.route("**/api/stakeholders/stake-1", async route => {
    const body = route.request().postDataJSON();
    if ("profile_id" in body) row.profile_id = body.profile_id;
    await route.fulfill({ json: row });
  });
  await page.goto("/portal/stakeholders");
  await page.getByRole("button", { name: "Edit North Partner" }).click();
  const account = page.getByRole("combobox", { name: /Portal account/ });
  await expect(account).toHaveValue("disabled-1");
  await expect(account.locator("option:checked")).toHaveText(/Disabled account.*Disabled/);
  await page.getByRole("textbox", { name: "Notes" }).fill("Only a note changed");
  const notesOnly = page.waitForRequest(request => request.method() === "PUT" && request.url().endsWith("/stakeholders/stake-1"));
  await page.getByRole("button", { name: "Save changes" }).click();
  expect((await notesOnly).postDataJSON()).not.toHaveProperty("profile_id");
  await page.getByRole("button", { name: "Edit North Partner" }).click();
  await account.selectOption("");
  const unlink = page.waitForRequest(request => request.method() === "PUT" && request.url().endsWith("/stakeholders/stake-1"));
  await page.getByRole("button", { name: "Save changes" }).click();
  expect((await unlink).postDataJSON()).toHaveProperty("profile_id", null);
});
