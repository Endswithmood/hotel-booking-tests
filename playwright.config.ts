
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 1 : 0,

  workers: 2,

  timeout: 30_000,

  expect: {
    timeout: 5_000,
  },

  reporter: [
    ['html', { open: 'never' }],
  ],

  outputDir: './test-results',

  use: {
    baseURL: 'https://automationintesting.online',

    ...devices['Desktop Chrome'],

    actionTimeout: 10_000,

    navigationTimeout: 15_000,

    trace: 'retain-on-failure',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
