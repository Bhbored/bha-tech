import { expect, test } from "@playwright/test";

test("keyboard users can open a service and carry it through to an inquiry", async ({ page }) => {
  await page.goto("/#home");
  const summary = page.locator("summary").filter({ hasText: "Websites & Customer Portals" });
  await summary.focus();
  await expect(summary).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(summary.locator("..")).not.toHaveAttribute("open");
  await page.keyboard.press("Space");
  await expect(summary.locator("..")).toHaveAttribute("open", "");
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: "Discuss your project" });
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByLabel("Interested in")).toHaveValue("Web Application");
});

test("services lead to the contact form", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const services = [
    { label: "Websites & Customer Portals", value: "Web Application" },
    { label: "Custom Business Software", value: "Custom Business System" },
    { label: "SaaS Product Development", value: "SaaS Development" },
    { label: "Mobile App Development", value: "Mobile Application" },
    { label: "APIs & System Integrations", value: "API and System Integration" },
    { label: "AI & Workflow Automation", value: "AI Integration" },
    { label: "Software Maintenance & Support", value: "Maintenance and Support" },
  ];
  await expect(page.locator("#services summary h3")).toHaveText(
    services.map(({ label }) => label),
  );
  for (const { label, value } of services) {
    const summary = page.locator("#services summary").filter({ hasText: label });
    const disclosure = summary.locator("..");
    if (await disclosure.getAttribute("open") === null) await summary.click();
    await expect(disclosure).toHaveAttribute("open", "");
    await disclosure.getByRole("link", { name: "Discuss your project" }).click();
    await expect(page.getByLabel("Interested in")).toHaveValue(value);
  }
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact-service option")).toHaveText([
    "Select a service",
    ...services.map(({ label }) => label),
    "Partnership",
    "Other",
  ]);
});

test("legal routes remain available directly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const route of ["privacy", "terms"]) {
    await page.goto("/" + route);
    await expect(page).toHaveURL(new RegExp(`/${route}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.getByRole("link", { name: "BHA Tech home" }).first().click();
  }
});

test("the public site shows the current team and footer without portal links", async ({ page }) => {
  await page.goto("/#about");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Products" })).toHaveAttribute(
    "href",
    "/#products",
  );
  await expect(footer.getByRole("link", { name: "Privacy policy" })).toHaveAttribute(
    "href",
    "/privacy",
  );
  await expect(footer.getByRole("link", { name: "Terms of use" })).toHaveAttribute(
    "href",
    "/terms",
  );
  await footer.getByRole("link", { name: "Return to the top" }).click();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.locator("#team h3")).toHaveText(["Bourhan", "Abdallah", "Anwar"]);
  await expect(
    page.locator('footer a[href*="shabakat"], a[href^="/login"], a[href^="/portal"]'),
  ).toHaveCount(0);
});

test("How We Work shows the approved four stages on a direct visit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#process");
  const process = page.locator("#process");
  await expect(process).toBeFocused();
  await expect(process.locator(".section-kicker")).toHaveText("Our process");
  await expect(process.getByRole("heading", { level: 2 })).toHaveText("How we work.");
  await expect(process.getByRole("heading", { level: 3 })).toHaveText([
    "Discover", "Plan", "Build", "Deliver",
  ]);
  const descriptions = process.locator(".process-track li p");
  await expect(descriptions).toHaveText([
    "We learn how your business runs, what is slowing it down and what a good result looks like.",
    "You get a clear scope, priorities and milestones before we write any code.",
    "We build in stages and share working versions, so your feedback shapes the product early.",
    "We launch it, help your team settle in and keep improving it as your needs change.",
  ]);
  for (const description of await descriptions.all()) {
    await expect(description).toHaveCSS("opacity", "1");
    await expect(description).toHaveCSS("transform", "none");
  }
});
