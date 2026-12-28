import { expect, test } from "@playwright/test";

const copy = [
  [
    "Websites & Customer Portals",
    "A site your customers can find, understand and use. Take bookings, sell services and give clients an account of their own."
  ],
  [
    "Custom Business Software",
    "Replace the spreadsheets and disconnected tools. One system for customers, inventory, orders and the way your team works."
  ],
  [
    "SaaS Product Development",
    "Turn your idea into a product people subscribe to, with sign-up, billing, accounts and permissions built in."
  ],
  [
    "Mobile App Development",
    "Put your service in your customers' pockets, or give your team what they need away from the desk."
  ],
  [
    "APIs & System Integrations",
    "Connect your payments, accounting and everyday tools so data moves by itself and nobody types it twice."
  ],
  [
    "AI & Workflow Automation",
    "Hand off the repetitive work, from reading documents to preparing reports, while your team keeps the final say."
  ],
  [
    "Software Maintenance & Support",
    "Fixes, updates and improvements after launch, so your software stays secure and keeps up with your business."
  ]
];

test("approved Services copy and exclusive disclosures work with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#services");
  const section = page.locator("#services");
  const rows = section.locator("details");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("What we build.");
  await expect(section.locator(".services-intro")).toHaveText(
    "From a first website to the system that runs your whole operation.",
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
