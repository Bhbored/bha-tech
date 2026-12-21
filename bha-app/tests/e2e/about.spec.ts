import { expect, test, type Page } from "@playwright/test";

function carousel(page: Page) {
  return page.getByRole("group", { name: "Founder portraits" });
}

async function expectFounder(page: Page, name: string, position: string) {
  const team = carousel(page);
  await expect(team.locator(".team-name")).toHaveText(name);
  await expect(team.locator(".team-role")).toHaveText("Co-founder & developer");
  await expect(team.locator(".team-counter")).toHaveText(position);
  await expect(team.getByRole("button", { pressed: true })).toHaveCount(1);
  await expect(team.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
}

test("the direct About link focuses one section with the approved content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#about");
  const about = page.locator("#about");
  await expect(about).toBeFocused();
  await expect(about.getByRole("heading", { level: 2 })).toHaveText("Your ideas. Our engineering.");
  await expect(about.getByRole("heading", { level: 3 })).toHaveText([
    "Making software work for you.", "A partner, not just a provider.", "The people behind BHA.",
  ]);
  await expect(about.locator(".section-kicker")).toHaveText([
    "About BHA Tech", "Our mission", "Why BHA Tech", "Our team",
  ]);
  await expect(about.locator(".section-description")).toHaveText([
    "We are a team of software developers based in Lebanon, working with businesses and founders to turn their ideas, challenges and requirements into reliable digital solutions.",
    "Our mission is to make software a practical advantage for businesses. Whether you are improving an existing operation or bringing a new idea to market, we focus on building solutions that make your work easier and help your business move forward.",
    "Meet the team behind our products, projects and engineering decisions.",
  ]);
  await expect(about.locator(".about-benefits h4")).toHaveText([
    "Built around you.", "Clear communication.", "Quality that lasts.", "Beyond the launch.",
  ]);
  await expect(about.locator(".about-benefits p")).toHaveText([
    "Your business is unique. Your software should reflect your needs, priorities and the way you work.",
    "Understand what we are building, why it matters and where your project stands throughout development.",
    "We focus on reliable, secure and easy-to-use software that can evolve with your business.",
    "We help you maintain and improve your software as your business grows, with support tailored to your needs.",
  ]);
});

test("founders stay synchronized through wraparound, keyboard and rapid turns", async ({ page }) => {
  await page.goto("/#about");
  const team = carousel(page);
  const previous = team.getByRole("button", { name: "Previous founder" });
  const next = team.getByRole("button", { name: "Next founder" });
  await expectFounder(page, "Bourhan", "01 / 03");
  await previous.click();
  await expectFounder(page, "Anwar", "03 / 03");
  await next.press("Enter");
  await expectFounder(page, "Bourhan", "01 / 03");
  await next.press("ArrowRight");
  await expectFounder(page, "Abdallah", "02 / 03");
  await expect(next).toBeFocused();
  await next.evaluate((button: HTMLButtonElement) => {
    for (let index = 0; index < 5; index++) button.click();
  });
  await expectFounder(page, "Bourhan", "01 / 03");
});

test("deliberate hover selects a visible rear portrait only once", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#about");
  const team = carousel(page);
  await team.scrollIntoViewIfNeeded();
  const target = team.getByRole("button", { name: "Anwar", exact: true });
  const point = await target.evaluate((button) => {
    const box = button.getBoundingClientRect();
    const y = box.top + box.height / 2;
    for (let x = box.left + 8; x < box.right - 8; x += 4) {
      if (button.contains(document.elementFromPoint(x, y))) return { x, y };
    }
    throw new Error("The rear portrait has no exposed hit area");
  });
  await page.mouse.move(point.x, point.y);
  await expectFounder(page, "Anwar", "03 / 03");
  await team.locator(".portrait-wheel").evaluate(async (wheel) => {
    await Promise.all(wheel.getAnimations().map((animation) => animation.finished));
  });
  await expectFounder(page, "Anwar", "03 / 03");
});

test.describe("touch interaction", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

  test("tapping an exposed portrait selects it with no transition in reduced motion", async ({ page }) => {
    await page.goto("/#about");
    const team = carousel(page);
    await expect(page.locator("#about")).toBeFocused();
    await team.locator(".portrait-stage").scrollIntoViewIfNeeded();
    await expect(team.locator(".portrait-wheel")).toHaveCSS("transition-property", "none");
    const target = team.getByRole("button", { name: "Abdallah", exact: true });
    const point = await target.evaluate((button) => {
      const box = button.getBoundingClientRect();
      const y = box.top + box.height / 2;
      for (let x = box.right - 8; x > box.left + 8; x -= 4) {
        if (button.contains(document.elementFromPoint(x, y))) return { x, y };
      }
      throw new Error("The rear portrait has no exposed touch area");
    });
    await page.touchscreen.tap(point.x, point.y);
    await expectFounder(page, "Abdallah", "02 / 03");
    await expect(team.locator(".portrait-wheel")).toHaveCSS("transition-property", "none");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});
