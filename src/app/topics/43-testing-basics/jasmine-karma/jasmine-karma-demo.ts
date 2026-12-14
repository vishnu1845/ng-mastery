import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { failure, loadVitest } from '../_shared/run-tests';
import { RamenShop } from './ramen-shop';

/** A Jasmine line, its Vitest version, and the Vitest version run for real. */
interface Pair {
  jasmine: string;
  vitest: string;
  run: (vitest: Awaited<ReturnType<typeof loadVitest>>) => unknown;
}

const PAIRS: Pair[] = [
  {
    jasmine: "const spy = jasmine.createSpy('notify')",
    vitest: "const spy = vi.fn().mockName('notify')",
    run: ({ vi }) => vi.fn().mockName('notify').getMockName(),
  },
  {
    jasmine: 'spy.and.returnValue(980)',
    vitest: 'spy.mockReturnValue(980)',
    run: ({ vi }) => vi.fn().mockReturnValue(980)(),
  },
  {
    jasmine: 'spy.calls.count()',
    vitest: 'spy.mock.calls.length',
    run: ({ vi }) => {
      const spy = vi.fn();
      spy('Naruto');
      spy('Sasuke');
      return spy.mock.calls.length;
    },
  },
  {
    jasmine: 'spy.calls.mostRecent().args',
    vitest: 'spy.mock.lastCall',
    run: ({ vi }) => {
      const spy = vi.fn();
      spy('Naruto');
      spy('Sasuke');
      return JSON.stringify(spy.mock.lastCall);
    },
  },
  {
    jasmine: 'expect(isOpen).toBeTrue()',
    vitest: 'expect(isOpen).toBe(true)',
    run: ({ expect }) => expect(true).toBe(true),
  },
  {
    jasmine: "jasmine.objectContaining({ name: 'Goku' })",
    vitest: "expect.objectContaining({ name: 'Goku' })",
    run: ({ expect }) =>
      expect({ name: 'Goku', power: 9001 }).toEqual(expect.objectContaining({ name: 'Goku' })),
  },
  {
    jasmine: 'jasmine.any(Number)',
    vitest: 'expect.any(Number)',
    run: ({ expect }) => expect({ ticket: 7 }).toEqual({ ticket: expect.any(Number) }),
  },
];

/** Jasmine and Karma: the test stack of apps made before v21, and how it maps to Vitest. */
@Component({
  imports: [CaseList],
  selector: 'app-jasmine-karma-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './jasmine-karma-demo.html',
})
export default class JasmineKarmaDemo {
  protected readonly pairs = PAIRS;
  protected readonly results = signal<string[]>([]);

  /** Runs the Vitest side of every pair. */
  protected async runAll(): Promise<void> {
    const vitest = await loadVitest();
    const results: string[] = [];
    for (const pair of PAIRS) {
      let value: unknown;
      const message = await failure(() => {
        value = pair.run(vitest);
      });
      results.push(
        message === null
          ? `✓ ${value === undefined ? 'passed' : String(value)}`
          : `✗ ${message.split('\n')[0]}`,
      );
    }
    this.results.set(results);
  }

  protected readonly cases: Case[] = [
    {
      code: 'Vitest: expect(true).toBeTrue() (a Jasmine-only matcher)',
      run: async () => {
        const { expect } = await loadVitest();
        return (
          (await failure(() => (expect(true) as unknown as { toBeTrue(): void }).toBeTrue())) ??
          'passed'
        );
      },
    },
    {
      code: 'Vitest: spy.and.returnValue(980) · spy.calls.count()',
      run: async () => {
        const { vi } = await loadVitest();
        const spy = vi.fn() as unknown as { and?: unknown; calls?: unknown };
        return `spy.and: ${typeof spy.and} · spy.calls: ${typeof spy.calls}`;
      },
    },
    {
      code: "vi.spyOn(shop, 'order'), then shop.order('Naruto')",
      run: async () => {
        const { vi } = await loadVitest();
        const shop = new RamenShop();
        const spy = vi.spyOn(shop, 'order');
        const ticket = shop.order('Naruto');
        return `returned: ${ticket} · the real method ran: ${shop.orders.length === 1} · calls seen: ${spy.mock.calls.length}`;
      },
    },
    {
      code: "vi.spyOn(shop, 'order').mockReturnValue(undefined): Jasmine's spyOn default",
      run: async () => {
        const { vi } = await loadVitest();
        const shop = new RamenShop();
        vi.spyOn(shop, 'order').mockReturnValue(undefined as unknown as number);
        const ticket = shop.order('Naruto');
        return `returned: ${ticket} · the real method ran: ${shop.orders.length === 1}`;
      },
    },
    {
      code: 'The Vitest side of the 7 pairs above',
      run: async () => {
        await this.runAll();
        const failed = this.results().filter((line) => line.startsWith('✗')).length;
        return `${this.results().length - failed} passed, ${failed} failed`;
      },
    },
    {
      code: 'typeof jasmine · typeof describe on this page',
      run: () => {
        const scope = globalThis as Record<string, unknown>;
        return `jasmine: ${typeof scope['jasmine']} · describe: ${typeof scope['describe']}: test globals exist only inside the test runner`;
      },
    },
  ];
}
