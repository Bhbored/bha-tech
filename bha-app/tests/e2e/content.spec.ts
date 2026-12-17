import { expect, test } from "@playwright/test";

test("keyboard users can open a service and carry it through to an inquiry", async ({ page }) => {
  await page.goto("/#home");
  const summary = page.locator("summary").filter({ hasText: "Web applications" });
  await summary.focus();
  await expect(summary).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: "Discuss this service" });
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByLabel("Service interested in")).toHaveValue("Web Application");
});

test("services lead to the contact form", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const summary of await page.locator("summary").all()) {
    await summary.click();
    await expect(summary.locator("..")).toHaveAttribute("open", "");
  }
  await page.getByRole("link", { name: "Discuss this service" }).last().click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByLabel("Service interested in")).toHaveValue("Maintenance and Support");
  await page.getByLabel("Full name").fill("Test Visitor");
  await page.getByLabel("Email address").fill("visitor@example.com");
  await page.getByLabel("Service interested in").selectOption("Web Application");
  await page.getByLabel("Estimated project type").selectOption("New product or system");
  await page.getByLabel("Message", { exact: false }).fill("A browser check of the contact form.");
  await page.getByRole("checkbox").check();
  if (
    await page
      .getByText("Online inquiry submission is temporarily unavailable.", {
        exact: false,
      })
      .isVisible()
  ) {
    await page.getByRole("button", { name: "Send Inquiry" }).click();
    await expect(page.getByRole("alert")).toContainText("temporarily unavailable");
    await expect(page.getByLabel("Full name")).toHaveValue("Test Visitor");
  }
});

test("legal routes remain available directly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const route of ["privacy", "terms"]) {
    await page.goto("/" + route);
    await expect(page).toHaveURL(new RegExp(`/${route}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.getByRole("link", { name: "BHA Tech home" }).first().click();
  }
});

test("the public site shows the current team and footer without portal links", async ({ page }) => {
  await page.goto("/#about");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Products" })).toHaveAttribute(
    "href",
    "/#products",
  );
  await expect(footer.getByRole("link", { name: "Privacy policy" })).toHaveAttribute(
    "href",
    "/privacy",
  );
  await expect(footer.getByRole("link", { name: "Terms of use" })).toHaveAttribute(
    "href",
    "/terms",
  );
  await footer.getByRole("link", { name: "Return to the top" }).click();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.locator("#about h3")).toHaveText(["Bourhan", "Abdallah", "Anwar"]);
  await expect(
    page.locator('footer a[href*="shabakat"], a[href^="/login"], a[href^="/portal"]'),
  ).toHaveCount(0);
});

test("submit displays field errors and keeps the visitor's entries", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");
  await page.getByLabel("Email address").fill("broken");
  await page.getByLabel("Phone number").fill("oops");
  await page.getByRole("button", { name: "Send Inquiry" }).click();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await expect(page.getByLabel("Email address")).toHaveValue("broken");
  await expect(page.getByText("Please select a service.")).toBeVisible();
  await expect(page.getByText("Please select a project type.")).toBeVisible();
  await expect(page.getByText("Please enter a valid phone number.")).toBeVisible();
  await page.getByLabel("Email address").fill("visitor@example.com");
  await expect(page.getByText("Please enter a valid email address.")).toHaveCount(0);
});
