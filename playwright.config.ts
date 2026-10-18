import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  testIgnore: "**/pilot/**",
  timeout: 45000,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  outputDir: "output/browser-results",
  reporter: [
    ["list"],
    ["html", { outputFolder: "output/browser-report", open: "never" }],
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://127.0.0.1:4175",
    browserName: "chromium",
    channel: process.env.CI ? undefined : "chrome",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "npm run preview -- --port 4175",
        url: "http://127.0.0.1:4175",
        reuseExistingServer: !process.env.CI,
      },
});
