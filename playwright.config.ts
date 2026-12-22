import { defineConfig, devices } from "@playwright/test";

const PORT = process.env.PORT || 3000;
const BASE_URL =
  process.env.PLAYWRIGHT_TEST_BASE_URL || `http://localhost:${PORT}`;
const DEV_PORT = Number(PORT) + 1;
const DEV_URL = `http://localhost:${DEV_PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: "dev-kit.spec.ts",
      use: { ...devices["Desktop Chrome"] },
      teardown: "sign-out",
    },
    {
      name: "sign-out",
      testMatch: "sign-out.teardown.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // The dev kit answers 404 in production, so it needs the dev server.
      name: "dev-kit",
      testMatch: "dev-kit.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: DEV_URL },
    },
  ],
  webServer: [
    {
      command: "pnpm start",
      url: BASE_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
    },
    {
      command: `pnpm dev --port ${DEV_PORT}`,
      url: `${DEV_URL}/dev/kit`,
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
    },
  ],
});
