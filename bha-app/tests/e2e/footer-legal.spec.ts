import { writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const email = "mailto:bourhan@bhatech-solutions.com";
const whatsapp = "https://wa.me/96171048125";

test.use({ reducedMotion: "reduce" });

test("Footer exposes the approved destinations and supports keyboard navigation", async ({ page }) => {
  await page.goto("/#contact");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByText("BHA Tech, Lebanon")).toBeVisible();
  const explore = footer.getByRole("navigation", { name: "Explore BHA Tech" });
  const destinations = [
    ["Products", "products"], ["Services", "services"], ["How We Work", "process"],
    ["About", "about"], ["Contact", "contact"],
  ];
  for (const [label, id] of destinations) {
    await expect(explore.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", `/#${id}`);
  }
  const connect = footer.getByRole("list", { name: "Connect" });
  const contactLinks = connect.getByRole("link");
  await expect(contactLinks).toHaveCount(3);
  for (const [name, href] of [
    ["Email", email], ["WhatsApp", whatsapp], ["LinkedIn", "https://www.linkedin.com/company/bhasolution"],
  ]) {
    await expect(connect.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
  await explore.getByRole("link", { name: "Contact", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(contactLinks.first()).toBeFocused();
  await expect(contactLinks.first()).toHaveCSS("outline-style", "solid");
  await footer.getByRole("link", { name: "Privacy policy" }).press("Enter");
  await expect(page).toHaveURL(/\/privacy$/);
  await footer.getByRole("link", { name: "Terms of use" }).press("Enter");
  await expect(page).toHaveURL(/\/terms$/);
  await footer.getByRole("link", { name: "Return to the top" }).press("Enter");
  await expect(page.locator("#home")).toBeFocused();
});

for (const theme of ["dark", "light"] as const) {
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    test(`Footer icon links are large enough, focusable and react to hover in ${theme} mode at ${width}px`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("bha-theme", value), theme);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#contact");
      const footer = page.getByRole("contentinfo");
      await footer.getByRole("navigation", { name: "Explore BHA Tech" }).getByRole("link").last().focus();
      for (const link of await footer.locator(".footer-connect a").all()) {
        const box = (await link.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
        const neutral = await link.evaluate((element) => getComputedStyle(element).color);
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
        await expect(link).toHaveCSS("outline-style", "solid");
        await link.evaluate((element) => element.blur());
        await link.hover();
        await expect(link).not.toHaveCSS("color", neutral);
      }
      if (width < 768) {
        const offset = await footer.locator(".footer-connect").evaluate((list) => {
          const rect = list.getBoundingClientRect();
          return Math.abs(rect.left + rect.width / 2 - document.documentElement.clientWidth / 2);
        });
        expect(offset).toBeLessThan(1);
      }
    });
  }

  test(`Footer and legal drafts fit in ${theme} mode`, async ({ page }, testInfo) => {
    await page.addInitScript((value) => localStorage.setItem("bha-theme", value), theme);
    const screenshotStyle = ".site-header, .back-to-top { visibility: hidden; }";
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#contact");
      const footer = page.getByRole("contentinfo");
      const wordmark = footer.locator(".footer-wordmark");
      await expect(wordmark).toBeVisible();
      await expect(wordmark).toHaveCSS("color", await footer.evaluate(el => getComputedStyle(el).color));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const marks = await footer.locator(".footer-wordmark svg").evaluateAll((logos) =>
        logos.map((logo) => ({ top: logo.getBoundingClientRect().top, height: logo.getBoundingClientRect().height })),
      );
      expect(marks).toHaveLength(2);
      expect(marks[0].height).toBeGreaterThan(0);
      expect(Math.abs(marks[0].top - marks[1].top)).toBeLessThan(2);
      expect(Math.abs(marks[0].height - marks[1].height)).toBeLessThan(3);
      await page.locator("#contact").blur();
      await footer.screenshot({ path: testInfo.outputPath(`footer-${theme}-${width}.png`), style: screenshotStyle });

      for (const [slug, title, count] of [
        ["privacy", "Privacy Policy", 12], ["terms", "Terms of Use", 11],
      ] as const) {
        await page.goto(`/${slug}`);
        await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
        await expect(page.locator(".legal-notice")).toHaveText("Draft pending company and professional legal review.");
        const article = page.getByRole("article", { name: title });
        await expect(article.getByRole("heading", { level: 2 })).toHaveCount(count);
        await expect(article.getByRole("link").first()).toHaveAttribute("href", email);
        await expect(article.getByRole("link").last()).toHaveAttribute("href", whatsapp);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (width !== 768) {
          await page.locator("main").screenshot({ path: testInfo.outputPath(`${slug}-${theme}-${width}.png`), style: screenshotStyle });
        }
        if (width === 1440 && theme === "dark") {
          const draft = await page.locator("main").innerText();
          await writeFile(testInfo.outputPath(`${slug}-draft.txt`), draft + "\n");
        }
      }
    }
  });
}
