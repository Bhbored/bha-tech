import { defineConfig } from "@playwright/test";

const baseURL = process.env.PREVIEW_URL ?? "http://127.0.0.1:5173";
const contactMockURL = "http://127.0.0.1:5174";

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "../artifacts/playwright",
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL,
    browserName: "chromium",
    channel: process.env.BROWSER_CHANNEL ?? "msedge",
    trace: "retain-on-failure",
  },
  webServer: [
    ...(process.env.PREVIEW_URL ? [] : [{
      command: "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort",
      url: baseURL,
      env: { VITE_API_BASE_URL: "" },
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    }]),
    {
      name: "Contact test app",
      command: "npm run dev -- --host 127.0.0.1 --port 5174 --strictPort",
      url: contactMockURL,
      env: { VITE_API_BASE_URL: contactMockURL + "/" },
      timeout: 30_000,
    },
  ],
});
