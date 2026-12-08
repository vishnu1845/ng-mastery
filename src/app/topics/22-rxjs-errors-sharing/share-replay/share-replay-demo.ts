import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  interval,
  map,
  Observable,
  share,
  shareReplay,
  Subject,
  Subscription,
  takeUntil,
} from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { RequestTimeline, RequestTracker } from '../../21-rxjs-flattening/_shared/request-tracker';

type Strategy = 'none' | 'share' | 'shareReplay';

interface Widget {
  name: string;
  at: number;
  got: string | null;
}

const WIDGETS: Pick<Widget, 'name' | 'at'>[] = [
  { name: 'Header', at: 0 },
  { name: 'Sidebar', at: 100 },
  { name: 'Footer', at: 900 },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Three widgets ask for the same user at 0, 100 and 900 ms. How many requests? */
@Component({
  imports: [RequestTimeline, CaseList],
  selector: 'app-share-replay-demo',
  styleUrl: './share-replay-demo.scss',
  templateUrl: './share-replay-demo.html',
})
export default class ShareReplayDemo {
  protected readonly tracker = new RequestTracker();
  protected readonly strategy = signal<Strategy | null>(null);
  protected readonly widgets = signal<Widget[]>([]);
  private subscriptions: Subscription[] = [];
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected run(strategy: Strategy): void {
    this.stop();
    this.tracker.reset();
    this.strategy.set(strategy);
    this.widgets.set(WIDGETS.map((widget) => ({ ...widget, got: null })));
    const started = performance.now();

    // ONE user$ for all three widgets: a 400 ms request
    const request$ = this.tracker.request('GET /api/user', 400, 'Naruto');
    const user$ =
      strategy === 'share'
        ? request$.pipe(share())
        : strategy === 'shareReplay'
          ? request$.pipe(shareReplay(1))
          : request$;

    WIDGETS.forEach((widget, index) => {
      this.timers.push(
        setTimeout(() => {
          this.subscriptions.push(
            user$.subscribe((name) => {
              const ms = Math.round(performance.now() - started);
              this.widgets.update((list) =>
                list.map((item, i) =>
                  i === index ? { ...item, got: `${name} at ${ms} ms` } : item,
                ),
              );
            }),
          );
        }, widget.at),
      );
    });
  }

  private stop(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    this.subscriptions = [];
  }

  // REFCOUNT AND ERRORS
  protected readonly cases: Case[] = [
    {
      code: 'interval(100).pipe(shareReplay(1))   // 2 subscribe, then both leave',
      run: () => this.ticksAfterLeaving((ticker$) => ticker$.pipe(shareReplay(1))),
    },
    {
      code: 'interval(100).pipe(shareReplay({ bufferSize: 1, refCount: true }))',
      run: () =>
        this.ticksAfterLeaving((ticker$) =>
          ticker$.pipe(shareReplay({ bufferSize: 1, refCount: true })),
        ),
    },
    {
      code: 'a request that fails once, .pipe(shareReplay(1)), subscribed twice',
      run: async () => {
        let calls = 0;
        const user$ = new Observable<string>((subscriber) => {
          calls++;
          const call = calls;
          setTimeout(
            () =>
              call === 1 ? subscriber.error(new Error('HTTP 500')) : subscriber.next('Naruto'),
            100,
          );
        }).pipe(shareReplay(1));
        const first = await this.firstResult(user$);
        const second = await this.firstResult(user$);
        return `first: ${first}, second: ${second}. The request ran ${calls} times`;
      },
    },
  ];

  /** Two subscribers for 500 ms, then both unsubscribe: does the source keep ticking? */
  private async ticksAfterLeaving(
    shareIt: (ticker$: Observable<number>) => Observable<number>,
  ): Promise<string> {
    let ticks = 0;
    // DEMO CLEANUP: `stop` ends the source after the measurement, even when shareReplay leaks it
    const stop = new Subject<void>();
    const shared$ = shareIt(
      interval(100).pipe(
        takeUntil(stop),
        map(() => ticks++),
      ),
    );
    const a = shared$.subscribe();
    const b = shared$.subscribe();
    await wait(500);
    a.unsubscribe();
    b.unsubscribe();
    const before = ticks;
    await wait(1000);
    const after = ticks - before;
    stop.next();
    return `ticks in the 1000 ms after everyone left: ${after}`;
  }

  private firstResult(source$: Observable<string>): Promise<string> {
    return new Promise((resolve) =>
      source$.subscribe({
        next: (value) => resolve(`"${value}"`),
        error: (e: Error) => resolve(`error ${e.message}`),
      }),
    );
  }
}
