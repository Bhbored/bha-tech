import { expect, test } from "@playwright/test";

const copy = [
  [
    "Websites & Customer Portals",
    "Build a stronger digital presence with websites and customer portals that make it easier for people to discover your business, access your services, book appointments and manage their accounts online."
  ],
  [
    "Custom Business Software",
    "Replace fragmented tools and manual processes with software built around how your business operates. Manage customers, inventory, orders and daily operations through a system tailored to your workflow."
  ],
  [
    "SaaS Product Development",
    "Turn your software idea into a subscription-based product. We develop SaaS platforms with customer onboarding, account management, billing and permissions, designed to evolve alongside your business."
  ],
  [
    "Mobile App Development",
    "Bring your services and operations closer to the people who use them. We build mobile applications that simplify customer interactions, support teams on the move and extend your business beyond the desktop."
  ],
  [
    "APIs & System Integrations",
    "Connect your software, payment providers, accounting tools and external platforms. Reduce duplicate work, keep information synchronized and make your systems work together."
  ],
  [
    "AI & Workflow Automation",
    "Reduce repetitive work through intelligent automation. From document processing and report generation to automated workflows, we build solutions that save time while keeping your team in control."
  ],
  [
    "Software Maintenance & Support",
    "Keep your software reliable, secure and relevant beyond launch. We provide ongoing maintenance, bug fixes, updates and agreed improvements as your business and its requirements evolve."
  ]
];

test("approved Services copy and exclusive disclosures work with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#services");
  const section = page.locator("#services");
  const rows = section.locator("details");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("What we build.");
  await expect(section.locator(".services-intro")).toHaveText(
    "From customer-facing websites to complex business systems, we design and develop software that solves real problems, improves operations and supports your next stage of growth.",
  );
  await expect(rows).toHaveCount(7);
  await expect(rows.nth(0)).toHaveAttribute("open", "");
  await expect(section.locator("details[open]")).toHaveCount(1);
  for (const [index, [title, description]] of copy.entries()) {
    const row = rows.nth(index);
    const summary = row.locator("summary");
    await expect(summary.locator("h3")).toHaveText(title);
    if (index !== 0) await summary.click();
    await expect(row.locator(".service-description p")).toHaveText(description);
    await expect(row.getByRole("link", { name: "Discuss your project" })).toBeVisible();
    await expect(section.locator("details[open]")).toHaveCount(1);
    await summary.click();
    await expect(section.locator("details[open]")).toHaveCount(0);
    await expect(row.getByRole("link", { name: "Discuss your project" })).toBeHidden();
  }
});

test("pointer collapse keeps content during the transition and settles after interruption", async ({ page }) => {
  await page.goto("/#services");
  const rows = page.locator("#services details");
  const first = rows.first();
  await first.locator("summary").click();
  await expect(first).not.toHaveAttribute("open");
  const frames = await first.evaluate(async (row) => {
    const read = () => {
      const css = getComputedStyle(row, "::details-content");
      return { height: parseFloat(css.blockSize), visibility: css.contentVisibility };
    };
    const start = read();
    await new Promise<void>((resolve) => {
      const nextFrame = () => {
        if (read().height < start.height || read().visibility === "hidden") resolve();
        else requestAnimationFrame(nextFrame);
      };
      requestAnimationFrame(nextFrame);
    });
    return [start, read()];
  });
  expect(frames[1].visibility).toBe("visible");
  expect(frames[1].height).toBeGreaterThan(0);
  expect(frames[1].height).toBeLessThan(frames[0].height);
  await first.locator("summary").click();
  await rows.nth(1).locator("summary").click();
  await rows.nth(2).locator("summary").dblclick();
  await expect(rows.nth(1)).not.toHaveAttribute("open");
  await expect(page.locator("#services details[open]")).toHaveCount(0);
  await rows.nth(2).locator("summary").click();
  await expect(page.locator("#services details[open]")).toHaveCount(1);
  await expect(rows.nth(2).getByRole("link", { name: "Discuss your project" })).toBeVisible();
  await expect.poll(() => first.evaluate((row) =>
    getComputedStyle(row, "::details-content").contentVisibility,
  )).toBe("hidden");
});

test("trigger text resists double-click selection and description text remains selectable", async ({ page }) => {
  await page.goto("/#services");
  const row = page.locator("#services details").first();
  await row.locator("h3").dblclick();
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("");
  await row.locator(".service-description p").dblclick();
  expect(await page.evaluate(() => window.getSelection()?.toString())).not.toBe("");
});
