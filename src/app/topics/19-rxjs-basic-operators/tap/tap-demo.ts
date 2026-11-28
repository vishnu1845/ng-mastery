import { Component, DestroyRef, inject, signal } from '@angular/core';
import { interval, map, of, Subscription, take, tap } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { EventLog, EventRecorder } from '../../17-rxjs-basics/_shared/event-log';
import { MarblePlayer } from '../_shared/marble-player';
import { emitEvery, LaneSpec } from '../_shared/marbles';

/** tap runs code for each value and passes the value on unchanged. */
@Component({
  imports: [MarblePlayer, CaseList, EventLog],
  selector: 'app-tap-demo',
  styleUrl: './tap-demo.scss',
  templateUrl: './tap-demo.html',
})
export default class TapDemo {
  protected readonly sideEffects = signal<string[]>([]);

  // THE VALUES DON'T CHANGE
  protected readonly lanes = (): LaneSpec[] => {
    this.sideEffects.set([]);
    const numbers$ = emitEvery([1, 2, 3, 4, 5], 400);
    return [
      { code: 'numbers$', source$: numbers$, input: true },
      {
        code: 'tap((n) => log(n))',
        source$: numbers$.pipe(tap((n) => this.sideEffects.update((log) => [...log, `log(${n})`]))),
      },
      {
        code: 'tap((n) => n * 10)   // return value ignored',
        source$: numbers$.pipe(tap((n) => n * 10)),
      },
      { code: 'map((n) => n * 10)   // changes it', source$: numbers$.pipe(map((n) => n * 10)) },
    ];
  };

  // ONE TAP PER SUBSCRIBER
  protected readonly cases: Case[] = [
    {
      code: 'one subscriber to of(1, 2, 3).pipe(tap(count))',
      run: () => {
        let calls = 0;
        of(1, 2, 3)
          .pipe(tap(() => calls++))
          .subscribe();
        return `tap ran ${calls} times`;
      },
    },
    {
      code: 'two subscribers to the same piped Observable',
      run: () => {
        let calls = 0;
        const counted$ = of(1, 2, 3).pipe(tap(() => calls++));
        counted$.subscribe();
        counted$.subscribe();
        return `tap ran ${calls} times`;
      },
    },
  ];

  // THE FULL OBSERVER: tap can watch subscribe, unsubscribe and finalize too
  protected readonly recorder = new EventRecorder();
  protected readonly running = signal(false);
  private subscription?: Subscription;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  protected watch(endEarly: boolean): void {
    this.subscription?.unsubscribe();
    this.recorder.reset();
    this.running.set(true);
    this.subscription = interval(300)
      .pipe(
        take(3),
        tap({
          subscribe: () => this.recorder.note('tap: subscribe'),
          next: (value) => this.recorder.add('next', `tap: next(${value})`),
          error: () => this.recorder.add('error', 'tap: error'),
          complete: () => this.recorder.add('complete', 'tap: complete'),
          unsubscribe: () => this.recorder.note('tap: unsubscribe'),
          finalize: () => {
            this.recorder.note('tap: finalize');
            this.running.set(false);
          },
        }),
      )
      .subscribe();
    if (endEarly) {
      setTimeout(() => {
        this.recorder.note('subscription.unsubscribe()');
        this.subscription?.unsubscribe();
      }, 500);
    }
  }
}
