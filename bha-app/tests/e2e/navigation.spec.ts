import { expect, test } from "@playwright/test";

test("first load uses dark mode and remembers an explicit theme choice", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(html).toHaveClass(/light/);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(html).not.toHaveClass(/light/);
});

test("the navbar contracts and expands with scroll direction", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo({ top: 550, behavior: "instant" }));
  await expect(page.locator(".site-header")).toHaveClass(/is-compact/);
  await page.screenshot({ path: testInfo.outputPath("compact-navbar.png") });
  await page.evaluate(() => window.scrollTo({ top: 350, behavior: "instant" }));
  await expect(page.locator(".site-header")).not.toHaveClass(/is-compact/);
});

test("desktop links reach every section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const id of ["home", "about", "products", "services", "contact"]) {
    await page.locator(`[data-nav-link="${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
  }
});

test("Tab continues at the chosen section after keyboard navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const start = page.getByRole("link", { name: "Start a project", exact: true }).first();
  await start.press("Enter");
  await expect(page.locator("#contact")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Full name")).toBeFocused();
  await page.getByRole("link", { name: "Return to the top" }).press("Enter");
  await expect(page.locator("#home")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(start).toBeFocused();
});

test("the mobile menu is keyboard operable and closes on navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator("#mobile-menu").getByRole("link", { name: "Products", exact: true }).click();
  await expect(page.locator("main")).not.toHaveAttribute("inert");
  await expect(page).toHaveURL(/#products$/);
  await expect(page.locator("#products")).toBeFocused();
});
