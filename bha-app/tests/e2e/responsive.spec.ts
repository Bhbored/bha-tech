import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"] as const) {
  test(`${theme} theme fits each viewport and passes an accessibility scan`, async ({
    page,
    context,
  }, testInfo) => {
    await context.addInitScript(
      (value) => localStorage.setItem("bha-theme", value),
      theme,
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 360, 375, 390, 430, 600, 768, 1023, 1024, 1025, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (width >= 1024) {
        await expect(page.locator(".desktop-navigation")).toBeVisible();
        const fits = await page.locator(".site-nav").evaluate((nav) => {
          const brand = nav.querySelector(".brand-logo")!.getBoundingClientRect();
          const menu = nav.querySelector(".desktop-navigation")!.getBoundingClientRect();
          const actions = nav.querySelector(".nav-actions")!.getBoundingClientRect();
          return brand.left >= 0 && actions.right <= innerWidth
            && brand.right <= menu.left && menu.right <= actions.left
            && [...nav.querySelectorAll(".desktop-navigation a")].every((link) => {
              const range = document.createRange();
              range.selectNodeContents(link);
              return range.getClientRects().length === 1;
            });
        });
        expect(fits).toBe(true);
      } else {
        await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
      }
      for (const id of ["products", "services", "process", "about", "contact"]) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        if (id === "process") {
          await page.evaluate(() => document.fonts.ready);
          const lines = await page.locator("#process .process-track h3").evaluateAll((headings) =>
            headings.map((heading) => {
              const range = document.createRange();
              range.selectNodeContents(heading);
              return range.getClientRects().length;
            }),
          );
          expect(lines).toEqual([1, 1, 1, 1]);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/");
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      audit.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
    ).toEqual([]);
    await page.screenshot({
      path: testInfo.outputPath(`full-${theme}.png`),
      fullPage: true,
    });
    await page.evaluate(() => {
      document.documentElement.style.zoom = "2";
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

for (const theme of ["dark", "light"]) {
  test(`Product transitions and contact alignment in ${theme}`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("bha-theme", value), theme);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#products");
    await page.locator(".product-stage").waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const index of [1, 2, 0]) {
        await page.locator(".product-choice button").nth(index).press("Enter");
        const active = page.locator(".product-detail").nth(index);
        await expect(active).not.toHaveAttribute("inert");
        await expect(page.locator(".product-stage")).not.toHaveAttribute("style", /height:/);
        if (width < 900) {
          const extra = await active.evaluate(card => {
            const last = card.lastElementChild as HTMLElement;
            const top = last.offsetParent === card ? 0 : (card as HTMLElement).offsetTop + card.clientTop;
            return top + card.clientHeight - last.offsetTop - last.offsetHeight
              - parseFloat(getComputedStyle(card).paddingBottom);
          });
          expect(Math.abs(extra)).toBeLessThan(2);
        }
      }
      const email = page.locator(".contact-channel-detail").first();
      expect(await email.evaluate(el => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))).toBeLessThan(1.1);
      if (width < 520) {
        const titleCenters = await page.locator(".footer-connect-title").evaluateAll(items => items.map(item => {
          const rect = item.getBoundingClientRect();
          return rect.left + rect.width / 2;
        }));
        const detailCenters = await page.locator(".footer-connect-detail").evaluateAll(items => items.map(item => {
          const rect = item.getBoundingClientRect();
          return rect.left + rect.width / 2;
        }));
        const pageCenter = await page.evaluate(() => innerWidth / 2);
        expect(titleCenters.every(center => Math.abs(center - pageCenter) < 1)).toBe(true);
        expect(detailCenters.every(center => Math.abs(center - pageCenter) < 1)).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}
