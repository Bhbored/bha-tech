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

test("homepage, desktop and footer follow the approved order and links focus every section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const ids = ["home", "products", "services", "process", "about", "contact"];
  const labels = ["Home", "Products", "Services", "How We Work", "About", "Contact"];
  expect(await page.locator("main [data-nav-section]").evaluateAll(
    (sections) => sections.map((section) => section.id),
  )).toEqual(ids);
  await expect(page.locator(".desktop-navigation a")).toHaveText(labels);
  await expect(page.getByRole("navigation", { name: "Explore BHA Tech" }).getByRole("link"))
    .toHaveText(labels.slice(1));
  for (const id of ids) {
    await page.locator(`[data-nav-link="${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeFocused();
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
  await page.getByRole("link", { name: "Home", exact: true }).press("Enter");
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
  const mobileLinks = page.locator("#mobile-menu [data-nav-link]");
  await expect(mobileLinks).toHaveText(["Home", "Products", "Services", "How We Work", "About", "Contact"]);
  await page.locator("#mobile-menu").getByRole("link", { name: "How We Work", exact: true }).click();
  await expect(page.locator("main")).not.toHaveAttribute("inert");
  await expect(page).toHaveURL(/#process$/);
  await expect(page.locator("#process")).toBeFocused();
});

test("process hash supports direct loads, legal links, history and keyboard continuation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#process");
  await expect(page.locator("#process")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Full name")).toBeFocused();

  for (const path of ["/privacy", "/terms"]) {
    await page.goto(path);
    const link = path === "/privacy"
      ? page.locator('[data-nav-link="process"]')
      : page.getByRole("navigation", { name: "Explore BHA Tech" }).getByRole("link", { name: "How We Work" });
    await link.press("Enter");
    await expect(page).toHaveURL(/\/#process$/);
    await expect(page.locator("#process")).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(path + "$"));
    await page.goForward();
    await expect(page.locator("#process")).toBeFocused();
  }
});

test("scrolling activates How We Work without changing the URL hash", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const id of ["services", "process", "about"]) {
    await page.locator(`#${id}`).evaluate((section) => {
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - 90, behavior: "instant" });
    });
    await expect(page.locator(`[data-nav-link="${id}"]`)).toHaveAttribute("aria-current", "location");
  }
  await expect(page).toHaveURL(/\/$/);
});
