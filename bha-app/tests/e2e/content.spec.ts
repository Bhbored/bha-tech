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
  await expect(page.getByLabel("Service interested in")).toHaveValue("Web Application");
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
    await expect(page.getByLabel("Service interested in")).toHaveValue(value);
  }
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact-service option")).toHaveText([
    "Select a service",
    ...services.map(({ label }) => label),
    "Partnership",
    "Other",
  ]);
  await page.getByLabel("Full name").fill("Test Visitor");
  await page.getByLabel("Email address").fill("visitor@example.com");
  await page.getByLabel("Service interested in").selectOption("Web Application");
  await page.getByLabel("Estimated project type").selectOption("New product or system");
  await page.getByLabel("Message", { exact: false }).fill("A browser check of the contact form.");
  await page.getByRole("checkbox").check();
  if (
    await page
      .getByText("Online inquiry submission is temporarily unavailable.", {
        exact: false,
      })
      .isVisible()
  ) {
    await page.getByRole("button", { name: "Send Inquiry" }).click();
    await expect(page.getByRole("alert")).toContainText("temporarily unavailable");
    await expect(page.getByLabel("Full name")).toHaveValue("Test Visitor");
  }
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
  const team = page.getByRole("group", { name: "Founder portraits" });
  for (const name of ["Bourhan", "Abdallah", "Anwar"]) {
    await expect(team.getByRole("button", { name })).toHaveCount(1);
  }
  await expect(
    page.locator('footer a[href*="shabakat"], a[href^="/login"], a[href^="/portal"]'),
  ).toHaveCount(0);
});

test("submit displays field errors and keeps the visitor's entries", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");
  await page.getByLabel("Email address").fill("broken");
  await page.getByLabel("Phone number").fill("oops");
  await page.getByRole("button", { name: "Send Inquiry" }).click();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await expect(page.getByLabel("Email address")).toHaveValue("broken");
  await expect(page.getByText("Please select a service.")).toBeVisible();
  await expect(page.getByText("Please select a project type.")).toBeVisible();
  await expect(page.getByText("Please enter a valid phone number.")).toBeVisible();
  await page.getByLabel("Email address").fill("visitor@example.com");
  await expect(page.getByText("Please enter a valid email address.")).toHaveCount(0);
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
    "We start by understanding your business, goals and challenges. Together, we identify what the software needs to solve and what success looks like.",
    "We turn your requirements into a clear development plan, defining the solution, project scope, priorities and milestones before development begins.",
    "We design, develop and test your software in stages, sharing working versions and incorporating your feedback throughout development.",
    "We prepare your software for launch, support the transition into everyday use and provide agreed maintenance and improvements as your needs evolve.",
  ]);
  for (const description of await descriptions.all()) {
    await expect(description).toHaveCSS("opacity", "1");
    await expect(description).toHaveCSS("transform", "none");
  }
});
