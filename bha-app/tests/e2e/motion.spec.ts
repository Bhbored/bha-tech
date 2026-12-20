import { expect, test } from "@playwright/test";

const snapshot = (canvas: ReturnType<import("@playwright/test").Page["locator"]>) =>
  canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL());

test("the core and its particle field animate, pause, and resume", async ({ page }) => {
  await page.goto("/#home");
  const canvas = page.locator("canvas");
  await canvas.waitFor();
  const crown = page.locator(".core-crown");
  const position = () => crown.evaluate((el) => getComputedStyle(el).transform);
  const first = await snapshot(canvas);
  const firstPosition = await position();
  await page.waitForTimeout(180);
  expect(await snapshot(canvas)).not.toBe(first);
  expect(await position()).not.toBe(firstPosition);
  await page.getByRole("button", { name: "Pause motion" }).click();
  const paused = await snapshot(canvas);
  const pausedPosition = await position();
  await page.waitForTimeout(180);
  expect(await snapshot(canvas)).toBe(paused);
  expect(await position()).toBe(pausedPosition);
  await page.getByRole("button", { name: "Play motion" }).click();
  await expect.poll(position).not.toBe(pausedPosition);
});

test("reduced motion stops artwork and hides its control", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const canvas = page.locator("canvas");
  await canvas.waitFor();
  const still = await snapshot(canvas);
  await page.waitForTimeout(180);
  expect(await snapshot(canvas)).toBe(still);
  await expect(page.getByRole("button", { name: "Pause motion" })).toBeHidden();
});

test("the product catalog distinguishes live products from concepts", async ({ page }) => {
  await page.goto("/#products");
  const section = page.locator("#products");
  await expect(section.locator(".product-choice button")).toHaveText([
    /Shabakat/,
    /Shiftline/,
    /Parcelway/,
  ]);
  await expect(section.getByText("Concept", { exact: false })).toHaveCount(2);
  await expect(section.getByText("Live product", { exact: true })).toBeVisible();
  await expect(section.getByRole("heading", {
    name: "Electricity billing & customer management",
  })).toBeVisible();
  await expect(section.getByText(
    "Manage subscribers, generate electricity bills, record payments, and track expenses in one platform built for local electricity providers and network operators.",
    { exact: true },
  )).toBeVisible();
  await expect(section.locator(".product-detail:not([inert]) .product-features li")).toHaveText([
    "Subscriber management",
    "Electricity billing",
    "Payments & invoices",
    "Expense tracking",
    "Pricing & billing plans",
    "Dashboard & reports",
  ]);
  await expect(section.locator("img, canvas")).toHaveCount(0);
  await expect(section.getByRole("link")).toHaveCount(1);
  await expect(section.getByRole("link", { name: "Explore Shabakat" })).toHaveAttribute(
    "href",
    "https://shabakatlb.com",
  );
  await section.getByRole("button", { name: "Shiftline" }).click();
  await expect(section.getByText("Team scheduling")).toBeVisible();
  await expect(section.getByRole("link")).toHaveCount(0);
  await section.getByRole("button", { name: "Parcelway" }).press("Enter");
  await expect(section.getByText("Proof of delivery")).toBeVisible();
});

test("the plane waits for its own entrance after a product change", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#products");
  await page.getByRole("button", { name: "Shiftline" }).click();
  const contact = page.locator("#contact");
  const plane = contact.locator(".contact-flight img");
  await contact.evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight / 2,
      behavior: "instant",
    }),
  );
  await expect(plane).toHaveCSS("opacity", "0");
  await contact.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(plane).toHaveCSS("opacity", "1");
});

test("the product gallery advances automatically and supports pause, dots and wraparound", async ({
  page,
}) => {
  await page.goto("/#products");
  const gallery = page.getByRole("region", { name: "Product gallery" });
  const current = gallery.locator("[aria-current=true]");
  await expect(current).toHaveAttribute("title", "Shiftline", { timeout: 12000 });
  await gallery.getByRole("button", { name: "Pause gallery" }).click();
  await expect(gallery.getByRole("button", { name: "Play gallery" })).toBeVisible();
  await gallery.getByRole("button", { name: "Go to product 3" }).click();
  await expect(current).toHaveAttribute("title", "Parcelway");
  await gallery.getByRole("button", { name: "Next product" }).click();
  await expect(current).toHaveAttribute("title", "Shabakat");
  await page.keyboard.press("ArrowLeft");
  await expect(current).toHaveAttribute("title", "Parcelway");
});

test("a horizontal drag changes the product with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#products");
  await expect(page.getByRole("button", { name: "Pause gallery" })).toHaveCount(0);
  const stage = page.locator(".product-stage");
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  await page.mouse.move(box!.x + 240, box!.y + 100);
  await page.mouse.down();
  await page.mouse.move(box!.x + 80, box!.y + 104, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText("Team scheduling")).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  for (const width of [390, 1440]) {
    test(`Shabakat CTA aligns without interaction and after product selection at ${width}px in ${theme} mode`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.addInitScript((value) => localStorage.setItem("bha-theme", value), theme);
      const products = page.locator("#products");
      const gallery = page.getByRole("region", { name: "Product gallery" });
      const card = gallery.locator(".product-detail:not([inert])");
      const cta = card.getByRole("link", { name: "Explore Shabakat" });
      const current = gallery.locator("[aria-current=true]");

      async function expectAligned() {
        await expect(cta).toBeVisible();
        await expect.poll(() => card.evaluate((detail) => {
          const button = detail.querySelector("a")!;
          const icon = detail.querySelector<SVGSVGElement>(".product-features li svg")!;
          const path = icon.querySelector("path")!;
          const stroke = parseFloat(getComputedStyle(path).strokeWidth);
          const checkLeft = new DOMPoint(path.getBBox().x - stroke / 2, 0)
            .matrixTransform(icon.getScreenCTM()!).x;
          const contentLeft = detail.querySelector("h4")!.getBoundingClientRect().left;
          const buttonLeft = button.getBoundingClientRect().left;
          return Math.max(Math.abs(buttonLeft - checkLeft), Math.abs(buttonLeft - contentLeft));
        })).toBeLessThan(0.5);
        await expect(cta).not.toHaveAttribute("style", /transform/);
      }

      async function scrollAfterIntro() {
        await expect(page.locator(".site-content")).not.toHaveAttribute("inert");
        await products.evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
        await expectAligned();
      }

      await page.goto("/");
      await page.reload();
      await scrollAfterIntro();

      const cdp = await page.context().newCDPSession(page);
      await Promise.all([
        page.waitForEvent("domcontentloaded"),
        cdp.send("Page.reload", { ignoreCache: true }),
      ]);
      await cdp.detach();
      await scrollAfterIntro();

      await page.goto("/#products");
      await expectAligned();
      await gallery.scrollIntoViewIfNeeded();
      await expect(current).toHaveAttribute("title", "Shiftline", { timeout: 12000 });

      await gallery.getByRole("button", { name: "Parcelway" }).click();
      await expect(current).toHaveAttribute("title", "Parcelway");
      await gallery.getByRole("button", { name: "Shabakat" }).click();
      await expect(current).toHaveAttribute("title", "Shabakat");
      await expectAligned();
    });
  }
}
