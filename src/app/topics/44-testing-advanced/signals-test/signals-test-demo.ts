import { Component, inject, Injector, runInInjectionContext, signal } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase } from '../_shared/lab-case';
import { OrderTotals } from './order-totals';

/** Testing signals: computed needs nothing, effects need an injector and a tick. */
@Component({
  imports: [CaseList],
  selector: 'app-signals-test-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './signals-test-demo.html',
})
export default class SignalsTestDemo {
  /** The real class on this page, created in the page's injection context. */
  protected readonly totals = runInInjectionContext(inject(Injector), () => new OrderTotals());
  protected readonly effectRuns = signal<string[]>([]);

  protected add(times: number): void {
    for (let i = 0; i < times; i++) this.totals.bowls.update((count) => count + 1);
    // the effect runs later, once, with the last value: read the log after it ran
    setTimeout(() => this.effectRuns.set([...this.totals.log]), 200);
  }

  protected readonly cases = [
    labCase('signal(2) and computed(() => bowls() * 980), then set(3)', (lab) =>
      lab.signalCases.computed(),
    ),
    labCase('new OrderTotals(): its constructor calls effect()', (lab) =>
      lab.signalCases.effectOutside(),
    ),
    labCase('runInInjectionContext(() => new OrderTotals()), set(3), and TestBed.tick()', (lab) =>
      lab.signalCases.effectTick(),
    ),
    labCase('set(1), set(2), set(3), then one TestBed.tick()', (lab) => lab.signalCases.batched()),
    labCase('A component with a signal and a computed: set(4)', (lab) =>
      lab.signalCases.component(),
    ),
  ];
}
