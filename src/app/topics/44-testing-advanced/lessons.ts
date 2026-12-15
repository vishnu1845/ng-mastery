import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/44-testing-advanced';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'component-test': {
    component: () => import('./component-test/component-test-demo'),
    notes: () => import('./component-test/notes.md'),
    files: [
      `${FOLDER}/component-test/order-card.spec.ts`,
      `${FOLDER}/component-test/order-card.ts`,
    ],
    factsTested: true,
  },
  'service-test': {
    component: () => import('./service-test/service-test-demo'),
    notes: () => import('./service-test/notes.md'),
    files: [
      `${FOLDER}/service-test/cart-service.spec.ts`,
      `${FOLDER}/service-test/cart-service.ts`,
    ],
    factsTested: true,
  },
  mocking: {
    component: () => import('./mocking/mocking-demo'),
    notes: () => import('./mocking/notes.md'),
    files: [`${FOLDER}/mocking/checkout.spec.ts`, `${FOLDER}/mocking/checkout.ts`],
    factsTested: true,
  },
  'http-testing': {
    component: () => import('./http-testing/http-testing-demo'),
    notes: () => import('./http-testing/notes.md'),
    files: [`${FOLDER}/http-testing/menu-api.spec.ts`, `${FOLDER}/http-testing/menu-api.ts`],
    factsTested: true,
  },
  'signals-test': {
    component: () => import('./signals-test/signals-test-demo'),
    notes: () => import('./signals-test/notes.md'),
    files: [
      `${FOLDER}/signals-test/order-totals.spec.ts`,
      `${FOLDER}/signals-test/order-totals.ts`,
    ],
    factsTested: true,
  },
  'pipe-directive-test': {
    component: () => import('./pipe-directive-test/pipe-directive-test-demo'),
    notes: () => import('./pipe-directive-test/notes.md'),
    files: [
      `${FOLDER}/pipe-directive-test/pipe-directive.spec.ts`,
      `${FOLDER}/pipe-directive-test/yen.pipe.ts`,
      `${FOLDER}/pipe-directive-test/highlight.ts`,
    ],
    factsTested: true,
  },
  'guard-router-test': {
    component: () => import('./guard-router-test/guard-router-test-demo'),
    notes: () => import('./guard-router-test/notes.md'),
    files: [`${FOLDER}/guard-router-test/auth.spec.ts`, `${FOLDER}/guard-router-test/auth.ts`],
    factsTested: true,
  },
  'fake-timers': {
    component: () => import('./fake-timers/fake-timers-demo'),
    notes: () => import('./fake-timers/notes.md'),
    files: [`${FOLDER}/fake-timers/debounce.spec.ts`, `${FOLDER}/fake-timers/debounce.ts`],
    factsTested: true,
  },
  harnesses: {
    component: () => import('./harnesses/harnesses-demo'),
    notes: () => import('./harnesses/notes.md'),
    files: [
      `${FOLDER}/harnesses/menu-board.spec.ts`,
      `${FOLDER}/harnesses/order-card-harness.ts`,
      `${FOLDER}/harnesses/menu-board.ts`,
    ],
    factsTested: true,
  },
  'e2e-playwright': {
    component: () => import('./e2e-playwright/e2e-playwright-demo'),
    notes: () => import('./e2e-playwright/notes.md'),
    files: ['e2e/facts/testing-advanced.spec.ts', 'playwright.config.ts'],
    factsTested: true,
  },
} satisfies TopicContent;
