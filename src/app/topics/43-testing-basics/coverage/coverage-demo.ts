import { afterNextRender, Component, computed, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { failure, loadVitest } from '../_shared/run-tests';
import { emptyHits, Hits, instrumentedShippingFee, percent, STATEMENTS } from './instrumented';

type Fee = (total: number, express: boolean) => number;
type Expect = Awaited<ReturnType<typeof import('../_shared/run-tests').loadVitest>>['expect'];

/** The tests of shipping-fee.spec.ts, plus one that checks nothing. */
const TESTS: { name: string; run: (fee: Fee, expect: Expect) => void }[] = [
  { name: 'is free from 3000 yen', run: (fee, expect) => expect(fee(3500, false)).toBe(0) },
  { name: 'adds 800 yen for express', run: (fee, expect) => expect(fee(1000, true)).toBe(1300) },
  {
    name: 'refuses an empty order',
    run: (fee, expect) => expect(() => fee(0, false)).toThrow('Empty order'),
  },
  {
    name: 'calls every path, checks nothing',
    run: (fee) => {
      fee(3500, false);
      fee(1000, true);
      try {
        fee(0, false);
      } catch {
        // ignored on purpose
      }
    },
  },
];

/** Runs some of the tests on the instrumented copy and returns the counters and results. */
async function measure(picked: number[], bug = false) {
  const { expect } = await loadVitest();
  const hits = emptyHits();
  const fee = instrumentedShippingFee(hits, bug);
  let failed = 0;
  for (const index of picked) {
    if ((await failure(() => TESTS[index].run(fee, expect))) !== null) failed++;
  }
  return { hits, passed: picked.length - failed, failed };
}

const report = (hits: Hits) =>
  `statements ${percent(hits.statements)} · branches ${percent(hits.branches)} · functions ${percent(hits.functions)}`;

/** Code coverage: which lines and branches your tests ran, and what that does not prove. */
@Component({
  imports: [CaseList],
  selector: 'app-coverage-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './coverage-demo.html',
})
export default class CoverageDemo {
  protected readonly tests = TESTS;
  protected readonly statements = STATEMENTS;
  protected readonly picked = signal<number[]>([0]);
  protected readonly hits = signal<Hits>(emptyHits());
  protected readonly summary = computed(() => report(this.hits()));

  constructor() {
    // The test lab loads from the page URL, so it runs in the browser only (not while prerendering)
    afterNextRender(() => void this.rerun());
  }

  protected async toggle(index: number): Promise<void> {
    this.picked.update((picked) =>
      picked.includes(index) ? picked.filter((item) => item !== index) : [...picked, index].sort(),
    );
    await this.rerun();
  }

  private async rerun(): Promise<void> {
    this.hits.set((await measure(this.picked())).hits);
  }

  protected readonly cases: Case[] = [
    {
      code: "Only 'adds 800 yen for express'",
      run: async () => report((await measure([1])).hits),
    },
    {
      code: "'is free from 3000 yen' + 'adds 800 yen for express'",
      run: async () => report((await measure([0, 1])).hits),
    },
    {
      code: 'All 3 tests of shipping-fee.spec.ts',
      run: async () => {
        const { hits, passed } = await measure([0, 1, 2]);
        return `${report(hits)} · ${passed} passed`;
      },
    },
    {
      code: "With a bug (express adds 0 yen): the real tests vs 'checks nothing'",
      run: async () => {
        const real = await measure([0, 1, 2], true);
        const empty = await measure([3], true);
        return `real tests: ${real.failed} failed · checks nothing: ${empty.failed} failed, ${report(empty.hits)}`;
      },
    },
  ];
}
