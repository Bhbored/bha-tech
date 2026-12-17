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
