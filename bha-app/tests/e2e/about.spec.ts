import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("the direct About link focuses a short introduction that leads to the team", async ({ page }) => {
  await page.goto("/#about");
  const about = page.locator("#about");
  await expect(about).toBeFocused();
  await expect(about.getByRole("heading", { level: 2 })).toHaveText("Your ideas. Our engineering.");
  await expect(about.getByRole("heading", { level: 3 })).toHaveText([
    "Built around you.", "Clear communication.", "Quality that lasts.", "Beyond the launch.",
  ]);
  await about.getByRole("link", { name: "Meet the team" }).press("Enter");
  await expect(page).toHaveURL(/#team$/);
  await expect(page.locator("#team")).toBeFocused();
  await expect(page.locator('.desktop-navigation [data-nav-link="about"]'))
    .toHaveAttribute("aria-current", "location");
});

for (const width of [390, 1440]) {
  test(`every founder is visible at once at ${width}px, with an initial for a missing portrait`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#team");
    const members = page.locator("#team .team-member");
    await expect(members.getByRole("heading", { level: 3 })).toHaveText(["Bourhan", "Abdallah", "Anwar"]);
    await expect(members.locator("p")).toHaveText(Array(3).fill("Co-founder & developer"));
    await expect(page.locator("#team button")).toHaveCount(0);
    for (const member of await members.all()) {
      await member.scrollIntoViewIfNeeded();
      await expect(member.locator("img:visible")).toHaveCount(1);
      await expect.poll(() => member.locator("img:visible").evaluate(
        (image: HTMLImageElement) => image.naturalWidth,
      )).toBeGreaterThan(1);
    }
    await expect(members.nth(1).locator(".team-initial")).toBeVisible();
  });
}
