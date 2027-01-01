import { expect, test } from "@playwright/test";

const ids = ["home", "products", "services", "process", "about", "team", "contact"];

for (const [width, height] of [[1280, 720], [1366, 680], [1440, 900], [1920, 1000]]) {
  test(`each section link fills a ${width}x${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#home");
    await page.evaluate(() => document.fonts.ready);
    for (const id of ids) {
      await page.evaluate((hash) => { location.hash = hash; }, id);
      const section = page.locator(`#${id}`);
      await expect(section).toBeFocused();
      await expect.poll(() => section.evaluate((element) =>
        Math.abs(element.getBoundingClientRect().top)), { message: `${id} top` }).toBeLessThan(2);
      const box = await section.boundingBox();
      expect(box!.height, `${id} height`).toBeGreaterThanOrEqual(height - 1);
      expect(box!.height, `${id} height`).toBeLessThanOrEqual(height + 2);
    }
  });
}
