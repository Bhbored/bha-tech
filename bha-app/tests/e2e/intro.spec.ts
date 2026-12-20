import { expect, test, type Page } from "@playwright/test";

async function expectReleased(page: Page) {
  await expect(page.locator(".site-intro")).toHaveCount(0);
  await expect(page.locator(".site-content")).not.toHaveAttribute("inert");
  await expect(page.locator("html")).not.toHaveAttribute("data-intro");
}

for (const theme of ["dark", "light"]) {
  for (const width of [390, 1440]) {
    test(`the original introduction counts to 100 in ${theme} at ${width}px`, async ({ page }) => {
      await page.addInitScript((value) => {
        localStorage.setItem("bha-theme", value);
        const observe = new MutationObserver((records) => {
          if (records.some(({ target }) =>
            target instanceof Element && target.matches(".intro-percentage[aria-valuenow='100']"),
          )) {
            document.documentElement.dataset.testIntroComplete = "true";
            observe.disconnect();
          }
        });
        observe.observe(document, { subtree: true, attributes: true, attributeFilter: ["aria-valuenow"] });
      }, theme);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/", { waitUntil: "domcontentloaded" });
      const progress = page.getByRole("progressbar", { name: "Introduction progress" });
      await expect(progress).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator(".site-content")).toHaveAttribute("inert", "");
      await expect(page.locator(".intro-progress-track")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-test-intro-complete", "true");
      await expectReleased(page);
      await page.locator("#home").getByRole("link", { name: "Start a project" }).click();
      await expect(page.locator("#contact")).toBeFocused();
      await expectReleased(page);
    });
  }
}

test("normal and cache-bypassing reload skip the intro, while a new tab plays it", async ({
  page, context,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).click();
  await expectReleased(page);
  await page.reload();
  await expectReleased(page);

  const cdp = await context.newCDPSession(page);
  await Promise.all([
    page.waitForEvent("load"),
    cdp.send("Page.reload", { ignoreCache: true }),
  ]);
  await cdp.detach();
  await expectReleased(page);

  const freshTab = await context.newPage();
  await freshTab.goto("/");
  await expect(freshTab.getByRole("progressbar")).toBeVisible();
  await freshTab.close();
});

test("Skip and Escape dismiss the introduction and Skip restores focus", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).press("Enter");
  await expectReleased(page);
  await expect(page.locator("#main-content")).toBeFocused();
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).waitFor();
  await page.keyboard.press("Escape");
  await expectReleased(page);
});

test("direct links and reduced motion skip the introduction", async ({ page }) => {
  await page.goto("/#products");
  await expect(page.locator("#products")).toBeFocused();
  await expectReleased(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expectReleased(page);
});

test("a live reduced-motion change ends the introduction", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectReleased(page);
});

test("missing navigation timing leaves the homepage interactive", async ({ page }) => {
  await page.addInitScript(() => {
    const original = performance.getEntriesByType.bind(performance);
    performance.getEntriesByType = (type) => type === "navigation" ? [] : original(type);
  });
  await page.goto("/");
  await expectReleased(page);
  await expect(page.locator("#home h1")).toBeVisible();
});

test("the defensive fallback releases the page when animation frames stall", async ({ page }) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 1;
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  await expectReleased(page);
  await expect(page.locator("#home").getByRole("link", { name: "Start a project" })).toBeEnabled();
  await expect(page.locator("#home .hero-line > span").first()).toHaveCSS("transform", "none");
});
