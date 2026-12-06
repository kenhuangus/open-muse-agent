import { defineConfig, devices } from "@playwright/test";

// Dedicated ports so E2E does not reuse a dev API missing OPEN_MUSE_E2E.
const WEB_PORT = Number(process.env.OPEN_MUSE_E2E_WEB_PORT ?? 3002);
const API_PORT = Number(process.env.OPEN_MUSE_E2E_API_PORT ?? 8791);
const SENTINEL_PORT = Number(process.env.OPEN_MUSE_E2E_SENTINEL_PORT ?? 8792);

const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://openmuse:openmuse@127.0.0.1:5433/open_muse_agent";

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "tests/e2e/global-setup.mjs",
  timeout: 120_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { outputFolder: "tests/e2e/report", open: "never" }]],
  use: {
    baseURL: `http://127.0.0.1:${WEB_PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: `pnpm --filter @open-muse/sentinel start`,
      url: `http://127.0.0.1:${SENTINEL_PORT}/health`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ...process.env,
        SENTINEL_PORT: String(SENTINEL_PORT),
      },
    },
    {
      command: `pnpm --filter @open-muse/api start`,
      url: `http://127.0.0.1:${API_PORT}/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        OPEN_MUSE_E2E: "1",
        OPEN_MUSE_API_HOST: "127.0.0.1",
        OPEN_MUSE_API_PORT: String(API_PORT),
        OPEN_MUSE_WEB_ORIGIN: `http://127.0.0.1:${WEB_PORT}`,
        DATABASE_URL: databaseUrl,
        REDIS_URL: process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
        SENTINEL_URL: `http://127.0.0.1:${SENTINEL_PORT}`,
        ARTIFACT_STORAGE_PATH: "data/artifacts-e2e",
      },
    },
    {
      command: `pnpm --filter @open-muse/web exec next start -p ${WEB_PORT}`,
      url: `http://127.0.0.1:${WEB_PORT}/`,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        ...process.env,
        OPEN_MUSE_WEB_DIST_DIR: ".next-e2e",
        OPEN_MUSE_API_URL: `http://127.0.0.1:${API_PORT}`,
        OPEN_MUSE_SENTINEL_URL: `http://127.0.0.1:${SENTINEL_PORT}`,
        NEXT_PUBLIC_OPEN_MUSE_API_URL: `http://127.0.0.1:${API_PORT}`,
        NEXT_PUBLIC_OPEN_MUSE_API_PORT: String(API_PORT),
        NEXT_PUBLIC_SENTINEL_URL: `http://127.0.0.1:${SENTINEL_PORT}`,
      },
    },
  ],
});