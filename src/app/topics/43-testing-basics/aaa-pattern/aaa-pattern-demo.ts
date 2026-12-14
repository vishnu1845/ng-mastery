import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { failure, loadVitest, runTests, summary, TestCase } from '../_shared/run-tests';
import { TodoList } from './todo-list';

/** One AAA step the demo shows, with what it found. */
interface Step {
  phase: 'Arrange' | 'Act' | 'Assert';
  code: string;
  state: string;
}

/** Arrange, Act, Assert: one behaviour per test, in three clear steps. */
@Component({
  imports: [CaseList],
  selector: 'app-aaa-pattern-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './aaa-pattern-demo.html',
})
export default class AaaPatternDemo {
  protected readonly steps = signal<Step[]>([]);

  protected async walk(): Promise<void> {
    const { expect } = await loadVitest();
    const list = new TodoList();
    list.add('Train with Kakashi');
    list.add('Eat ramen');
    const steps: Step[] = [
      {
        phase: 'Arrange',
        code: "list.add('Train with Kakashi'); list.add('Eat ramen')",
        state: `open: ${list.open()}`,
      },
    ];
    list.complete('Eat ramen');
    steps.push({ phase: 'Act', code: "list.complete('Eat ramen')", state: `open: ${list.open()}` });
    const message = await failure(() => expect(list.open()).toBe(1));
    steps.push({
      phase: 'Assert',
      code: 'expect(list.open()).toBe(1)',
      state: message === null ? 'passed' : message,
    });
    this.steps.set(steps);
  }

  protected readonly cases: Case[] = [
    {
      code: 'The 3 tests of todo-list.spec.ts, each with a fresh list (beforeEach)',
      run: async () => {
        const { expect } = await loadVitest();
        let list = new TodoList();
        const fresh = (fn: () => unknown) => () => {
          list = new TodoList();
          return fn();
        };
        const tests: TestCase[] = [
          {
            name: 'counts a completed todo as done',
            fn: fresh(() => {
              list.add('Train with Kakashi');
              list.add('Eat ramen');
              list.complete('Eat ramen');
              expect(list.open()).toBe(1);
            }),
          },
          {
            name: 'trims the title',
            fn: fresh(() => {
              list.add('  Find Sasuke  ');
              expect(list.titles()).toEqual(['Find Sasuke']);
            }),
          },
          {
            name: 'refuses an empty title',
            fn: fresh(() => expect(() => list.add('   ')).toThrow('A todo needs a title')),
          },
        ];
        return summary(await runTests(tests));
      },
    },
    {
      code: 'The same tests sharing one list (no beforeEach), in two orders',
      run: async () => {
        const { expect } = await loadVitest();
        const shared = (order: 'count first' | 'trim first') => {
          const list = new TodoList();
          const count: TestCase = {
            name: 'count',
            fn: () => {
              list.add('Eat ramen');
              list.complete('Eat ramen');
              expect(list.open()).toBe(0);
            },
          };
          const trim: TestCase = {
            name: 'trim',
            fn: () => {
              list.add('  Find Sasuke  ');
              expect(list.titles()).toEqual(['Find Sasuke']);
            },
          };
          return order === 'count first' ? [count, trim] : [trim, count];
        };
        const a = summary(await runTests(shared('count first')));
        const b = summary(await runTests(shared('trim first')));
        return `count first: ${a} · trim first: ${b}`;
      },
    },
    {
      code: 'Two asserts in one test, the first fails: does the second run?',
      run: async () => {
        const { expect } = await loadVitest();
        let reached = 0;
        const message = await failure(() => {
          expect(2).toBe(3);
          reached++;
          expect('Naruto').toBe('Sasuke');
          reached++;
        });
        return `lines after the first expect that ran: ${reached} · reported: ${message?.split('\n')[0]}`;
      },
    },
    {
      code: 'expect.soft(…) twice, both wrong',
      run: async () => {
        const { expect } = await loadVitest();
        let reached = 0;
        const message = await failure(() => {
          expect.soft(2).toBe(3);
          reached++;
          expect.soft('Naruto').toBe('Sasuke');
          reached++;
        });
        return `reached the end: ${reached === 2} · outside a Vitest test: ${message === null ? 'nothing reported' : message.split('\n')[0]}`;
      },
    },
    {
      code: "expect(() => list.add('   ')).toThrow(…) · expect(list.add('   ')).toThrow(…)",
      run: async () => {
        const { expect } = await loadVitest();
        const list = new TodoList();
        const wrapped = await failure(() =>
          expect(() => list.add('   ')).toThrow('A todo needs a title'),
        );
        const direct = await failure(() => expect(list.add('   ')).toThrow('A todo needs a title'));
        return `in a function: ${wrapped ?? 'passed'} · called directly: the test fails with "${direct?.split('\n')[0]}"`;
      },
    },
  ];
}
