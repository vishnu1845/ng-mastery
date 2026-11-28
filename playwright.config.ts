import { defineConfig, devices } from '@playwright/test';

// END-TO-END CHECKS, against the real production build (run `npm run build` first)
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['line']] : 'line',
  use: {
    baseURL: 'http://localhost:4000',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run serve:ssr',
    env: { PORT: '4000' },
    url: 'http://localhost:4000',
    reuseExistingServer: !process.env['CI'],
  },
});
