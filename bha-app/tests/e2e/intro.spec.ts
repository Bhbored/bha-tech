import { expect, test } from "@playwright/test";

for (const [theme, width] of [["dark", 1440], ["light", 390]] as const) {
  test(`the seamless introduction releases the ${theme} layout`, async ({ page }, testInfo) => {
    await page.addInitScript((value) => localStorage.setItem("bha-theme", value), theme);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const intro = page.locator(".site-intro");
    await expect(intro).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(intro.getByRole("progressbar")).toHaveCount(0);
    await expect(page.locator(".site-content")).toHaveAttribute("inert", "");
    expect(await page.locator(".intro-center").innerHTML()).toBe(
      await page.locator(".site-header .brand-logo").innerHTML(),
    );
    await expect(page.locator(".site-header .brand-logo")).toBeHidden();
    const logoWidths = await page.locator(".intro-center, .site-header .brand-logo").evaluateAll(
      (logos) => logos.map((logo) => (logo as HTMLElement).offsetWidth),
    );
    expect(logoWidths).toHaveLength(2);
    expect(logoWidths[0]).toBe(logoWidths[1]);
    await expect(intro).toHaveCount(0);
    await expect(page.locator(".site-header .brand-logo")).toBeVisible();
    await expect(page.locator(".site-content")).not.toHaveAttribute("inert");
    await expect(page.locator("html")).not.toHaveAttribute("data-intro");
    await page.screenshot({ path: testInfo.outputPath("hero.png") });
  });
}

test("Skip and Escape dismiss the introduction", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).click();
  await expect(page.locator(".site-intro")).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "Skip intro" }).waitFor();
  await page.keyboard.press("Escape");
  await expect(page.locator(".site-intro")).toHaveCount(0);
});

test("direct links and reduced motion skip the introduction", async ({
  page,
}) => {
  await page.goto("/#products");
  await expect(page.locator(".site-intro")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".site-intro")).toHaveCount(0);
});

test("a live reduced-motion change ends the introduction", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".site-intro")).toHaveCount(0);
});
