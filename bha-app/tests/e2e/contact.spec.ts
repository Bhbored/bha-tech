import { expect, test } from "@playwright/test";

const emailUrl = "mailto:bourhan@bhatech-solutions.com";
const whatsappUrl = "https://wa.me/96171048125";
const projectMessage = "A synthetic browser check of the contact form.";

test.use({ reducedMotion: "reduce" });

test("Contact shows the approved copy, destinations and form labels", async ({ page }) => {
  await page.goto("/#contact");
  const contact = page.getByRole("region", { name: "Let's build together." });

  await expect(contact.locator(".section-kicker")).toHaveText("Contact us");
  await expect(contact.locator(".section-description")).toHaveText(
    "Have a project in mind, a business challenge to solve, or an idea you want to explore? Tell us what you need, and we'll work with you to find the right solution.",
  );
  await expect(contact.getByRole("link", { name: "Email us bourhan@bhatech-solutions.com" }))
    .toHaveAttribute("href", emailUrl);
  await expect(contact.getByRole("link", { name: "Chat on WhatsApp +961 71 048 125" }))
    .toHaveAttribute("href", whatsappUrl);
  await expect(contact.locator('a[href^="tel:"]')).toHaveCount(0);

  for (const label of ["Full name", "Email address", "Tell us about your project"]) {
    await expect(contact.getByRole("textbox", { name: label, exact: true })).toHaveAttribute("required");
  }
  for (const label of ["Interested in", "Project type"]) {
    await expect(contact.getByRole("combobox", { name: label, exact: true })).toHaveAttribute("required");
  }
  for (const label of ["Phone number (optional)", "Company name (optional)"]) {
    await expect(contact.getByLabel(label, { exact: true })).not.toHaveAttribute("required");
  }
  await expect(contact.getByRole("checkbox")).toHaveAttribute("required");
  await expect(contact.getByRole("heading", { name: "Tell us about your project." })).toBeVisible();
  await expect(contact.getByText("Get in touch directly", { exact: true })).toHaveCount(0);
  const cards = contact.locator(".contact-channels a");
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    await expect(card).toHaveCSS("border-top-width", "1px");
    await expect(card.locator(".contact-channel-arrow")).toBeVisible();
  }
  await expect(contact.getByRole("heading", { level: 3 })).toHaveCSS("border-bottom-width", "1px");
  await expect(contact.getByRole("textbox", { name: "Tell us about your project" })).toHaveAttribute(
    "placeholder",
    "Tell us about your idea, business needs or the problem you want to solve.",
  );
  await expect(contact.getByLabel("Project type").locator("option")).toHaveText([
    "Select a project type",
    "New product or system",
    "Existing product improvement",
    "Integration or automation",
    "Ongoing support",
    "Not sure yet",
  ]);
});

test("unavailable contact provides keyboard alternatives and preserves entries without sending", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/contact", async (route) => {
    requests++;
    await route.abort();
  });
  await page.goto("/#contact");
  const contact = page.locator("#contact");
  const notice = contact.getByRole("status");
  const fullName = contact.getByLabel("Full name");
  await expect(contact).toBeFocused();
  await expect(notice).toContainText("Online inquiry submission is temporarily unavailable.");
  await expect(notice.getByRole("link", { name: "email us" })).toHaveAttribute("href", emailUrl);
  await expect(notice.getByRole("link", { name: "chat on WhatsApp" })).toHaveAttribute("href", whatsappUrl);
  await expect(contact.getByRole("button", { name: "Send Inquiry" })).toBeDisabled();

  for (const link of [
    contact.getByRole("link", { name: "Email us bourhan@bhatech-solutions.com" }),
    contact.getByRole("link", { name: "Chat on WhatsApp +961 71 048 125" }),
    notice.getByRole("link", { name: "email us" }),
    notice.getByRole("link", { name: "chat on WhatsApp" }),
  ]) {
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS("outline-style", "solid");
  }
  await page.keyboard.press("Tab");
  await expect(fullName).toBeFocused();
  await fullName.fill("Test Visitor");
  const message = contact.getByRole("textbox", { name: "Tell us about your project" });
  await message.fill(projectMessage);
  await fullName.press("Enter");
  await contact.locator("form").evaluate((form: HTMLFormElement) => form.requestSubmit());
  await expect(contact.locator("form")).toHaveAttribute("aria-busy", "false");
  await expect(fullName).toHaveValue("Test Visitor");
  await expect(message).toHaveValue(projectMessage);
  await expect(notice).toBeVisible();
  await expect(contact.getByRole("alert")).toHaveCount(0);
  expect(requests).toBe(0);
});

test.describe("configured contact", () => {
  test.use({ baseURL: "http://127.0.0.1:5174" });

  test("validates, sends the existing payload, preserves values on error and clears on success", async ({ page }) => {
    let releaseFirstResponse!: () => void;
    const firstResponseReady = new Promise<void>((resolve) => {
      releaseFirstResponse = resolve;
    });
    const requests: unknown[] = [];
    await page.route("**/api/contact", async (route) => {
      expect(route.request().method()).toBe("POST");
      expect(route.request().headers()["content-type"]).toBe("application/json");
      requests.push(route.request().postDataJSON());
      if (requests.length === 1) {
        await firstResponseReady;
        await route.fulfill({ status: 503, json: { message: "Delivery is temporarily unavailable." } });
      } else {
        await route.fulfill({ status: 204 });
      }
    });

    await page.goto("/#contact");
    const contact = page.locator("#contact");
    const name = contact.getByLabel("Full name");
    const email = contact.getByLabel("Email address");
    const phone = contact.getByLabel("Phone number");
    const consent = contact.getByRole("checkbox");
    const message = contact.getByRole("textbox", { name: "Tell us about your project" });
    const send = contact.getByRole("button", { name: "Send Inquiry" });
    await expect(contact.getByRole("status")).toHaveCount(0);
    await expect(send).toBeEnabled();
    await email.fill("broken");
    await phone.fill("oops");
    await send.press("Enter");
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription("Please enter your full name.");
    await expect(email).toHaveValue("broken");
    await expect(email).toHaveAccessibleDescription("Please enter a valid email address.");
    await expect(phone).toHaveAccessibleDescription("Please enter a valid phone number.");
    await expect(contact.getByRole("alert").filter({ hasText: "Please select a service." })).toBeVisible();
    await expect(contact.getByText("Please select a project type.")).toBeVisible();
    await expect(consent).toHaveAccessibleDescription("Please confirm that we may respond to your inquiry.");
    expect(requests).toHaveLength(0);

    await name.fill(" Test Visitor ");
    await email.fill("visitor@example.com");
    await expect(email).toHaveAttribute("aria-invalid", "false");
    await expect(email).not.toHaveAttribute("aria-describedby");
    await phone.fill("+961 12 345 678");
    await contact.getByLabel("Company name").fill("Test Company");
    await contact.getByLabel("Interested in").selectOption("Web Application");
    await contact.getByLabel("Project type").selectOption("New product or system");
    await message.fill(projectMessage);
    await consent.check();

    await send.press("Enter");
    try {
      await expect(contact.getByRole("button", { name: "Sending…" })).toBeDisabled();
      await expect(contact.locator("form")).toHaveAttribute("aria-busy", "true");
      await expect(name).toBeDisabled();
    } finally {
      releaseFirstResponse();
    }
    await expect(contact.getByRole("alert")).toHaveText("Delivery is temporarily unavailable.");
    await expect(message).toHaveValue(projectMessage);
    await expect(consent).toBeChecked();

    await send.press("Enter");
    await expect(contact.getByRole("status")).toContainText("Your message was received.");
    await expect(name).toHaveValue("");
    await expect(message).toHaveValue("");
    await expect(consent).not.toBeChecked();
    const payload = {
      fullName: "Test Visitor",
      email: "visitor@example.com",
      phone: "+961 12 345 678",
      company: "Test Company",
      service: "Web Application",
      projectType: "New product or system",
      message: projectMessage,
      consent: true,
    };
    expect(requests).toEqual([payload, payload]);
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`Contact fits desktop and mobile in ${theme} mode`, async ({ page }, testInfo) => {
    await page.addInitScript((value) => localStorage.setItem("bha-theme", value), theme);
    for (const width of [320, 390, 768, 1440]) {
      await page.goto("about:blank");
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#contact");
      const contact = page.locator("#contact");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(contact).toBeFocused();
      await page.evaluate(() => document.fonts.ready);
      await expect(contact.getByRole("heading", { level: 2 })).toBeInViewport();

      const layout = await contact.evaluate((section) => {
        const about = document.querySelector("#about")!;
        const intro = section.querySelector(".contact-intro")!;
        const form = section.querySelector("form")!;
        const css = getComputedStyle(section);
        const aboutBottom = parseFloat(getComputedStyle(about).paddingBottom);
        const introBox = intro.getBoundingClientRect();
        const formBox = form.getBoundingClientRect();
        return {
          aboutBottom,
          contactTop: parseFloat(css.paddingTop),
          contactBottom: parseFloat(css.paddingBottom),
          adjacent: Math.abs(about.getBoundingClientRect().bottom - section.getBoundingClientRect().top) < 1,
          border: css.borderTopWidth,
          sideBySide: formBox.left >= introBox.right && Math.abs(formBox.top - introBox.top) < 1,
          stacked: formBox.top >= introBox.bottom && Math.abs(formBox.left - introBox.left) < 1,
          fits: section.scrollWidth <= innerWidth && document.documentElement.scrollWidth <= innerWidth,
        };
      });
      expect(layout.adjacent).toBe(true);
      expect(layout.border).toBe("1px");
      expect(layout.aboutBottom).toBeCloseTo(width === 1440 ? 118.08 : 72, 1);
      expect(layout.contactTop).toBeCloseTo(layout.aboutBottom / 2, 1);
      expect(layout.contactBottom).toBeCloseTo(layout.aboutBottom, 1);
      expect(layout.fits).toBe(true);
      expect(width === 1440 ? layout.sideBySide : layout.stacked).toBe(true);
      if (width === 390) {
        const email = contact.locator(".contact-channel-detail").first();
        expect(await email.evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return range.getClientRects().length;
        })).toBe(1);
      }
      if (width !== 320) {
        await contact.blur();
        await contact.screenshot({
          path: testInfo.outputPath(`contact-${theme}-${width}.png`),
          style: ".site-header { visibility: hidden; }",
        });
      }
    }
  });
}
