import {
  afterNextRender,
  Component,
  createComponent,
  DestroyRef,
  EnvironmentInjector,
  inject,
  signal,
  Type,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { wait } from '../../38-state-management/_shared/store-app';
import {
  cleanUpLeaks,
  workingSince,
  FixedAlert,
  FixedListener,
  FixedSubscription,
  FixedTimer,
  LeakyAlert,
  LeakyListener,
  LeakySubscription,
  LeakyTimer,
  PriceAlerts,
  SignalSubscription,
} from './leaky-widgets';

/** What each widget is waiting for: time passing, a resize, or an alert. */
type Trigger = 'time' | 'resize' | 'alert';

const PAIRS: {
  what: string;
  trigger: Trigger;
  leaky: Type<unknown>;
  fixed: Type<unknown>;
  fix: string;
}[] = [
  {
    what: 'interval(50).subscribe(…)',
    trigger: 'time',
    leaky: LeakySubscription,
    fixed: FixedSubscription,
    fix: 'with takeUntilDestroyed()',
  },
  {
    what: 'setInterval(…, 50)',
    trigger: 'time',
    leaky: LeakyTimer,
    fixed: FixedTimer,
    fix: 'with clearInterval() in DestroyRef.onDestroy()',
  },
  {
    what: "window.addEventListener('resize', …)",
    trigger: 'resize',
    leaky: LeakyListener,
    fixed: FixedListener,
    fix: "as host: { '(window:resize)': … }",
  },
  {
    what: 'a root service keeps a callback: alerts.listeners.push(…)',
    trigger: 'alert',
    leaky: LeakyAlert,
    fixed: FixedAlert,
    fix: 'removed in DestroyRef.onDestroy()',
  },
];

/** Memory leaks, measured: open and close a widget 5 times, then count who is still working. */
@Component({
  imports: [CaseList],
  selector: 'app-memory-leaks-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './memory-leaks-demo.html',
})
export default class MemoryLeaksDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly leaky = signal(true);
  protected readonly closed = signal(0);
  protected readonly running = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Every 300 ms: how many closed panels did work in the last 300 ms?
      const watch = setInterval(() => this.running.set(workingSince(performance.now() - 300)), 300);
      destroyRef.onDestroy(() => {
        clearInterval(watch);
        cleanUpLeaks(); // leave the rest of the site clean
      });
    });
  }

  /** Creates the panel and destroys it at once, like opening and closing a dialog. */
  private openAndClose(type: Type<unknown>, times: number): void {
    for (let i = 0; i < times; i++) {
      createComponent(type, {
        environmentInjector: this.env,
        hostElement: document.createElement('div'),
      }).destroy();
    }
  }

  protected openClose(): void {
    this.openAndClose(this.leaky() ? LeakySubscription : FixedSubscription, 5);
    this.closed.update((closed) => closed + 5);
  }

  protected cleanUp(): void {
    cleanUpLeaks();
    this.closed.set(0);
  }

  /** Opens and closes `type` 5 times, triggers its work, and counts the destroyed ones still working. */
  private async stillWorking(type: Type<unknown>, trigger: Trigger): Promise<string> {
    this.cleanUp(); // start from zero, even after the live demo
    this.openAndClose(type, 5);
    const start = performance.now();
    if (trigger === 'resize') window.dispatchEvent(new Event('resize'));
    if (trigger === 'alert') this.env.get(PriceAlerts).notify();
    await wait(200);
    const count = workingSince(start);
    cleanUpLeaks();
    return `opened and closed 5 times · still working after destroy: ${count}`;
  }

  protected readonly cases: Case[] = [
    ...PAIRS.flatMap(({ what, trigger, leaky, fixed, fix }) => [
      {
        code: `${what} in the constructor, never stopped`,
        run: () => this.stillWorking(leaky, trigger),
      },
      { code: `${what} ${fix}`, run: () => this.stillWorking(fixed, trigger) },
    ]),
    {
      code: 'toSignal(interval(50)): no unsubscribe written at all',
      run: () => this.stillWorking(SignalSubscription, 'time'),
    },
  ];
}
