import { Topic } from '@core/models/topic.model';

export const testingAdvancedTopic: Topic = {
  id: 44,
  slug: 'testing-advanced',
  title: 'Testing Components, Services & HTTP',
  part: 'testing',
  outline: [
    'component-test',
    'service-test',
    'mocking',
    'http-testing',
    'signals-test',
    'pipe-directive-test',
    'guard-router-test',
    'fake-timers',
    'harnesses',
    'e2e-playwright',
  ],
  lessons: [
    { slug: 'component-test', title: 'Testing a component: inputs, outputs, DOM' },
    { slug: 'service-test', title: 'Testing a service' },
    { slug: 'mocking', title: 'Fakes: vi.fn, useValue, useClass, spies' },
    { slug: 'http-testing', title: 'HTTP tests with HttpTestingController' },
    { slug: 'signals-test', title: 'Testing signals, computed and effects' },
    { slug: 'pipe-directive-test', title: 'Testing pipes and directives' },
    { slug: 'guard-router-test', title: 'Testing guards and routes' },
    { slug: 'fake-timers', title: 'Fake timers: tests that move the clock' },
    { slug: 'harnesses', title: 'Component harnesses (CDK)' },
    { slug: 'e2e-playwright', title: 'End-to-end tests with Playwright' },
  ],
  content: () => import('./lessons'),
};
