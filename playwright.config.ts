import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';
import { accounts } from './e2e/accounts';

/** Test-only settings. The database is a throwaway directory, reseeded on every run. */
const env = {
  DATABASE_URL: '',
  PGLITE_DIR: fileURLToPath(new URL('./.data/e2e', import.meta.url)),
  JWT_SECRET: 'end-to-end-secret-that-is-32-characters',
  ADMIN_EMAIL: accounts.admin.email,
  ADMIN_PASSWORD: accounts.admin.password,
  DEMO_USER_EMAIL: accounts.user.email,
  DEMO_USER_PASSWORD: accounts.user.password,
  AUTH_RATE_LIMIT: '1000',
  LOG_LEVEL: 'error',
  PORT: '4000',
};

export default defineConfig({
  testDir: 'e2e',
  // One database is shared, so tests run one at a time.
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    // Locally use the installed Chrome; CI downloads Playwright's Chromium.
    channel: process.env.CI ? undefined : 'chrome',
    timezoneId: 'Asia/Kolkata',
    locale: 'en-IN',
  },
  projects: [
    {
      name: 'journeys',
      testMatch: /journeys|accessibility|security|usability/,
      use: devices['Desktop Chrome'],
    },
    { name: 'screenshots', testMatch: /screenshots/, use: devices['Desktop Chrome'] },
  ],
  webServer: [
    {
      command: 'npm run db:seed -- --reset && npm run dev -w apps/api',
      url: 'http://localhost:4000/api/health',
      env,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npm run build -w apps/web && npm run preview -w apps/web',
      url: 'http://localhost:4173',
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
