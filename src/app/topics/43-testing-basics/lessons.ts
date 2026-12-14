import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/43-testing-basics';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'why-test': {
    component: () => import('./why-test/why-test-demo'),
    notes: () => import('./why-test/notes.md'),
    files: [`${FOLDER}/why-test/cart-total.spec.ts`, `${FOLDER}/why-test/cart-total.ts`],
    factsTested: true,
  },
  'vitest-basics': {
    component: () => import('./vitest-basics/vitest-basics-demo'),
    notes: () => import('./vitest-basics/notes.md'),
    files: [`${FOLDER}/vitest-basics/matchers.spec.ts`, 'angular.json'],
    factsTested: true,
  },
  'aaa-pattern': {
    component: () => import('./aaa-pattern/aaa-pattern-demo'),
    notes: () => import('./aaa-pattern/notes.md'),
    files: [`${FOLDER}/aaa-pattern/todo-list.spec.ts`, `${FOLDER}/aaa-pattern/todo-list.ts`],
    factsTested: true,
  },
  'testbed-fixture': {
    component: () => import('./testbed-fixture/testbed-fixture-demo'),
    notes: () => import('./testbed-fixture/notes.md'),
    files: [
      `${FOLDER}/testbed-fixture/ramen-counter.spec.ts`,
      `${FOLDER}/testbed-fixture/ramen-counter.ts`,
      `${FOLDER}/_lab/testbed-lab.ts`,
      'scripts/build-testing-lab.mjs',
    ],
    factsTested: true,
  },
  'zoneless-tests': {
    component: () => import('./zoneless-tests/zoneless-tests-demo'),
    notes: () => import('./zoneless-tests/notes.md'),
    files: [
      `${FOLDER}/zoneless-tests/order-status.spec.ts`,
      `${FOLDER}/zoneless-tests/order-status.ts`,
    ],
    factsTested: true,
  },
  coverage: {
    component: () => import('./coverage/coverage-demo'),
    notes: () => import('./coverage/notes.md'),
    files: [
      `${FOLDER}/coverage/shipping-fee.spec.ts`,
      `${FOLDER}/coverage/shipping-fee.ts`,
      `${FOLDER}/coverage/instrumented.ts`,
    ],
    factsTested: true,
  },
  'jasmine-karma': {
    component: () => import('./jasmine-karma/jasmine-karma-demo'),
    notes: () => import('./jasmine-karma/notes.md'),
    files: [
      `${FOLDER}/jasmine-karma/ramen-shop.ts`,
      `${FOLDER}/_shared/run-tests.ts`,
      `${FOLDER}/_lab/vitest-lab.ts`,
    ],
    factsTested: true,
  },
} satisfies TopicContent;
