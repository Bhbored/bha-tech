import { expect, test } from "@playwright/test";

test("the 3D viewer loads on demand and supports keyboard controls", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/core/bha-core.glb")) requests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const open = page.getByRole("button", { name: "View in 3D" });
  await expect(open).toBeVisible();
  expect(requests).toHaveLength(0);
  // Apply the production script policy to the viewer even under the Vite dev server.
  await page.evaluate(() => {
    const policy = document.createElement("meta");
    policy.httpEquiv = "Content-Security-Policy";
    policy.content = "script-src 'self'";
    document.head.appendChild(policy);
  });
  await open.press("Enter");

  const dialog = page.getByRole("dialog", { name: "BHA Core" });
  await expect(dialog).toBeVisible();
  const slider = dialog.getByRole("slider", { name: "Layer spacing" });
  await expect(slider).toBeEnabled({ timeout: 15000 });

  // Browser builds without a WebGL context use the rendered view.
  if (
    !(await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2"))))
  ) {
    await expect(dialog.getByText(/3D unavailable/)).toBeVisible();
    expect(requests).toHaveLength(0);
  } else {
    expect(requests).toHaveLength(1);
    await expect(dialog.getByText(/Drag to rotate/)).toBeVisible();
    const canvas = dialog.locator("canvas");
    const initial = await canvas.screenshot();
    await dialog.getByRole("button", { name: "Rotate right" }).press("Enter");
    const rotated = await canvas.screenshot();
    expect(rotated.equals(initial)).toBe(false);
    await dialog.getByRole("button", { name: "Zoom in" }).press("Enter");
    const zoomed = await canvas.screenshot();
    expect(zoomed.equals(rotated)).toBe(false);
    await slider.press("Home");
    await expect(slider).toHaveValue("0");
    expect((await canvas.screenshot()).equals(zoomed)).toBe(false);
    await dialog.getByRole("button", { name: "Reset view" }).press("Enter");
    await expect(slider).toHaveValue("60");
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("the mobile viewer can separate the layers even if the model fails to load", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.route("**/core/bha-core.glb", (route) => route.abort());
  await page.goto("/#home");
  const open = page.getByRole("button", { name: "View in 3D" });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "BHA Core" });
  await expect(dialog.getByText(/3D unavailable/)).toBeVisible();
  const slider = dialog.getByRole("slider", { name: "Layer spacing" });
  const crown = dialog.locator('img[src="/core/crown.webp"]');
  const position = await crown.boundingBox();
  await slider.press("End");
  await expect(slider).toHaveValue("100");
  expect((await crown.boundingBox())!.y).toBeLessThan(position!.y);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.getByRole("button", { name: "Close 3D view" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(page.getByRole("button", { name: "Pause motion" })).toBeVisible();
});
