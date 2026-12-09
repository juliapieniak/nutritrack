import { defineConfig, devices } from '@playwright/test';
import path from 'path';

const AUTH_STATE_FILE = path.join(__dirname, 'test/e2e/.auth-state.json');

export default defineConfig({
  testDir: './test/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'auth-setup',
      testMatch: '**/auth.setup.ts',
    },
    {
      name: 'unauthenticated',
      testMatch: '**/auth.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'authenticated',
      testMatch: [
        '**/dashboard.spec.ts',
        '**/planner.spec.ts',
        '**/recipes.spec.ts',
        '**/ai-estimate.spec.ts',
        '**/assistant.spec.ts',
      ],
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH_STATE_FILE,
      },
      dependencies: ['auth-setup'],
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
