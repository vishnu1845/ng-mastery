import { Topic } from '@core/models/topic.model';

export const testingBasicsTopic: Topic = {
  id: 43,
  slug: 'testing-basics',
  title: 'Unit Testing Basics (Vitest & TestBed)',
  part: 'testing',
  outline: [
    'why-test',
    'vitest-basics',
    'aaa-pattern',
    'testbed-fixture',
    'zoneless-tests',
    'coverage',
    'jasmine-karma',
  ],
  lessons: [
    { slug: 'why-test', title: 'Why test, and what a unit test is' },
    { slug: 'vitest-basics', title: 'Vitest: describe, it, expect and vi' },
    { slug: 'aaa-pattern', title: 'Arrange, Act, Assert' },
    { slug: 'testbed-fixture', title: 'TestBed and the ComponentFixture' },
    { slug: 'zoneless-tests', title: 'Zoneless tests: whenStable()' },
    { slug: 'coverage', title: 'Code coverage: what it shows and what it hides' },
    { slug: 'jasmine-karma', title: 'Jasmine and Karma: the old stack' },
  ],
  content: () => import('./lessons'),
};
