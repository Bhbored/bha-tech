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

  const viewer = page.locator(".core-viewer");
  await expect(viewer).toBeVisible();
  const slider = viewer.getByRole("slider", { name: "Layer spacing" });
  await expect(viewer.getByRole("status")).not.toHaveText(/Loading/, { timeout: 15000 });
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Browser builds without a WebGL context use the rendered view.
  if (
    !(await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2"))))
  ) {
    await expect(viewer.getByText(/3D unavailable/)).toBeVisible();
    expect(requests).toHaveLength(0);
  } else {
    expect(requests).toHaveLength(1);
    await expect(viewer.getByText(/Drag to rotate/)).toBeVisible();
    const canvas = viewer.locator("canvas");
    const initial = await canvas.screenshot();
    await page.keyboard.press("ArrowRight");
    const rotated = await canvas.screenshot();
    expect(rotated.equals(initial)).toBe(false);
    await canvas.hover();
    await page.mouse.wheel(0, 200);
    await expect.poll(() => slider.inputValue().then(Number)).toBeLessThan(60);
    expect((await canvas.screenshot()).equals(rotated)).toBe(false);
    await page.mouse.wheel(0, -200);
    await expect(slider).toHaveValue("60");
  }

  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("the mobile viewer can separate the layers even if the model fails to load", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.route("**/core/bha-core.glb", (route) => route.abort());
  await page.goto("/#home");
  const open = page.getByRole("button", { name: "View in 3D" });
  const art = await page.locator(".core-artwork").boundingBox();
  await page.mouse.click(art!.x + art!.width / 2, art!.y + art!.height / 2);
  const viewer = page.locator(".core-viewer");
  await expect(viewer.getByText(/3D unavailable/)).toBeVisible();
  const slider = viewer.getByRole("slider", { name: "Layer spacing" });
  const crown = viewer.locator('img[src="/core/crown.webp"]');
  await viewer.locator(".viewer-stage").hover();
  const position = await crown.boundingBox();
  await slider.press("End");
  await expect(slider).toHaveValue("100");
  expect((await crown.boundingBox())!.y).toBeLessThan(position!.y);
  expect(await viewer.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.mouse.click(20, 80);
  await expect(viewer).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(page.getByRole("button", { name: "Pause motion" })).toBeVisible();
});
