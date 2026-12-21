import { writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const email = "mailto:bourhan@bhatech-solutions.com";
const whatsapp = "https://wa.me/96171048125";

test.use({ reducedMotion: "reduce" });

test("Footer exposes the approved destinations and supports keyboard navigation", async ({ page }) => {
  await page.goto("/#contact");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("region", { name: "BHA Tech" })).toBeVisible();
  await expect(footer.getByRole("heading", { level: 2 })).toHaveText(["BHA Tech", "Explore", "Connect"]);
  await expect(footer.getByText("Based in Lebanon.")).toBeVisible();
  const explore = footer.getByRole("navigation", { name: "Explore BHA Tech" });
  const destinations = [
    ["Products", "products"], ["Services", "services"], ["How We Work", "process"],
    ["About", "about"], ["Contact", "contact"],
  ];
  for (const [label, id] of destinations) {
    await expect(explore.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", `/#${id}`);
  }
  const connect = footer.getByRole("region", { name: "Connect" });
  const contactLinks = connect.getByRole("link");
  await expect(contactLinks).toHaveCount(3);
  for (const [index, href] of [email, whatsapp, "https://www.linkedin.com/company/bhasolution"].entries()) {
    await expect(contactLinks.nth(index)).toHaveAttribute("href", href);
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
    test(`Footer Connect titles match Explore hover in ${theme} mode at ${width}px`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("bha-theme", value), theme);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#contact");

      const footer = page.getByRole("contentinfo");
      const linkedin = footer.getByRole("link", { name: /LinkedIn @bhasolution/ });
      await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/company/bhasolution");
      await expect(linkedin.getByText("@bhasolution")).toBeVisible();
      if (width < 520) {
        const rows = footer.locator(".footer-connect a");
        const centers = await rows.locator(".footer-connect-title").evaluateAll((items) => items.map((item) => {
          const rect = item.getBoundingClientRect();
          return rect.left + rect.width / 2;
        }));
        const iconLefts = await rows.locator("svg").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().left));
        const detailCenters = await rows.locator(".footer-connect-detail").evaluateAll((items) => items.map((item) => {
          const rect = item.getBoundingClientRect();
          return rect.left + rect.width / 2;
        }));
        const pageCenter = await page.evaluate(() => innerWidth / 2);
        expect(centers.every((center) => Math.abs(center - pageCenter) < 1)).toBe(true);
        expect(Math.max(...iconLefts) - Math.min(...iconLefts)).toBeLessThan(20);
        expect(detailCenters.every((center) => Math.abs(center - pageCenter) < 1)).toBe(true);
      }

      const exploreLink = footer.getByRole("navigation", { name: "Explore BHA Tech" }).getByRole("link", { name: "Products" });
      await exploreLink.hover();
      await expect.poll(() => exploreLink.evaluate((element) => getComputedStyle(element, "::after").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
      const exploreColor = await exploreLink.evaluate((element) => getComputedStyle(element).color);

      await footer.getByRole("navigation", { name: "Explore BHA Tech" }).getByRole("link").last().focus();
      for (const row of await footer.locator(".footer-connect a").all()) {
        const detail = row.locator(".footer-connect-detail");
        const neutral = await detail.evaluate(element => getComputedStyle(element).color);
        await page.keyboard.press("Tab");
        await expect(row).toBeFocused();
        await expect(row).toHaveCSS("outline-style", "solid");
        await row.evaluate(element => element.blur());
        await row.hover();
        const title = row.locator("strong");
        await expect(title).toHaveCSS("color", exploreColor);
        await expect.poll(() => title.evaluate(element => getComputedStyle(element, "::after").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
        await expect(detail).toHaveCSS("color", neutral);
        await expect(row).toHaveCSS("text-decoration-line", "none");
        await expect(detail).toHaveCSS("text-decoration-line", "none");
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
      await expect(footer.locator(".footer-wordmark")).toBeVisible();
      await expect(footer.locator(".footer-top")).toHaveCSS(
        "grid-template-columns",
        new RegExp(width === 1440 ? "^([\\d.]+px ){2}[\\d.]+px$" : width === 768 ? "^[\\d.]+px [\\d.]+px$" : "^[\\d.]+px$"),
      );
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
