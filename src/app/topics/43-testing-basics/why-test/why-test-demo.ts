import { Component, computed, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { loadVitest, runTests, summary, TestCase, TestResult } from '../_shared/run-tests';
import { CartItem, cartTotal, cartTotalRefactored } from './cart-total';

type Total = (items: CartItem[], couponPercent?: number) => number;

/** The four tests of cart-total.spec.ts, for any version of the function. */
async function cartTests(total: Total): Promise<TestCase[]> {
  const { expect } = await loadVitest();
  return [
    { name: 'is 0 for an empty cart', fn: () => expect(total([])).toBe(0) },
    {
      name: 'adds price × quantity',
      fn: () => expect(total([{ name: 'Ramen', price: 980, quantity: 3 }])).toBe(2940),
    },
    {
      name: 'takes a percent coupon off',
      fn: () => expect(total([{ name: 'Gyoza', price: 450, quantity: 2 }], 10)).toBe(810),
    },
    {
      name: 'rounds to whole yen',
      fn: () => expect(total([{ name: 'Tea', price: 333, quantity: 1 }], 15)).toBe(283),
    },
  ];
}

/** Why test: a refactor that looks fine, and the tests that notice. */
@Component({
  imports: [CaseList],
  selector: 'app-why-test-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './why-test-demo.html',
})
export default class WhyTestDemo {
  protected readonly version = signal<'original' | 'refactored'>('original');
  protected readonly results = signal<TestResult[]>([]);
  protected readonly verdict = computed(() =>
    this.results().length ? summary(this.results()) : 'Not run yet',
  );

  protected async run(): Promise<void> {
    const total = this.version() === 'original' ? cartTotal : cartTotalRefactored;
    this.results.set(await runTests(await cartTests(total)));
  }

  protected readonly cases: Case[] = [
    {
      code: 'The 4 tests against cartTotal',
      run: async () => summary(await runTests(await cartTests(cartTotal))),
    },
    {
      code: 'The same 4 tests against cartTotalRefactored',
      run: async () => {
        const results = await runTests(await cartTests(cartTotalRefactored));
        const failed = results.filter((result) => !result.passed);
        return `${summary(results)} · ${failed.map((result) => `"${result.name}": ${result.message}`).join(' · ')}`;
      },
    },
    {
      code: 'Clicking through the shop with 1 bowl of each: does anyone notice?',
      run: () => {
        const cart = [
          { name: 'Ramen', price: 980, quantity: 1 },
          { name: 'Gyoza', price: 450, quantity: 1 },
        ];
        return `original: ${cartTotal(cart)} yen · refactored: ${cartTotalRefactored(cart)} yen · same: ${cartTotal(cart) === cartTotalRefactored(cart)}`;
      },
    },
    {
      code: 'How long do the 4 tests take?',
      run: async () => {
        const tests = await cartTests(cartTotal);
        const start = performance.now();
        await runTests(tests);
        const ms = performance.now() - start;
        return `${ms < 50 ? 'under 50 ms' : `${ms.toFixed(0)} ms`}: cheap enough to run on every save`;
      },
    },
  ];
}
