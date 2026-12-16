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

test("the product deck shows Shabakat and room for the next build", async ({ page }) => {
  await page.goto("/#products");
  const section = page.locator("#products");
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator(".product-panel-product")).toHaveCount(1);
  await expect(section.locator(".product-panel")).toHaveCount(2);
  await expect(section.locator(".product-panel-product").first()).toHaveCSS("opacity", "1");
  const shabakat = section.locator(".product-panel-product").first();
  await expect(shabakat.locator(".product-capability")).toHaveCount(6);
  await expect(shabakat.locator(".product-capability").last()).toHaveCSS("opacity", "1");
  await expect(section.getByRole("link", { name: "Explore Shabakat" })).toHaveAttribute(
    "href",
    "https://shabakatlb.com",
  );
  await expect(section.getByRole("link", { name: "Start a project" })).toHaveAttribute(
    "href",
    "/#contact",
  );
});
