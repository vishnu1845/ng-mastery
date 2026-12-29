import { defineConfig, devices } from '@playwright/test';

// FACTS MEASURED WITH REAL TIMERS (debounce, delays, intervals): a busy CPU shifts them,
// so they run one at a time, after everything else has finished
const TIMING = [
  '**/facts/animations.spec.ts',
  '**/facts/material-cdk-a11y.spec.ts',
  '**/facts/architecture.spec.ts',
  '**/facts/whats-new.spec.ts',
  '**/facts/scenarios.spec.ts',
  '**/facts/error-handling.spec.ts',
  '**/facts/typescript.spec.ts',
  '**/facts/rxjs-*.spec.ts',
  '**/facts/advanced-signals.spec.ts',
  '**/facts/signals-rxjs-interop.spec.ts',
  '**/facts/resources.spec.ts',
  '**/facts/routing-basics.spec.ts',
  '**/facts/lazy-loading.spec.ts',
  '**/facts/guards-resolvers.spec.ts',
  '**/facts/template-driven-forms.spec.ts',
  '**/facts/reactive-forms.spec.ts',
  '**/facts/custom-form-controls.spec.ts',
  '**/facts/signal-forms.spec.ts',
  '**/facts/deployment.spec.ts',
  '**/facts/testing-basics.spec.ts',
  '**/facts/testing-advanced.spec.ts',
  '**/facts/security.spec.ts',
  '**/facts/deferrable-views.spec.ts',
  '**/facts/change-detection.spec.ts',
  '**/facts/state-management.spec.ts',
  '**/facts/performance.spec.ts',
  '**/facts/ssr-hydration.spec.ts',
];

// END-TO-END CHECKS, against the real production build (run `npm run build` first)
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['line']] : 'line',
  use: {
    baseURL: process.env['BASE_URL'] ?? 'http://localhost:4000',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: TIMING },
    {
      name: 'timing',
      use: { ...devices['Desktop Chrome'] },
      testMatch: TIMING,
      workers: 1,
      dependencies: ['chromium'],
    },
  ],
  webServer: {
    command: 'npm run serve:ssr',
    env: { PORT: '4000' },
    url: 'http://localhost:4000',
    reuseExistingServer: !process.env['CI'],
  },
});
