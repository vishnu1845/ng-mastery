import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  concatMap,
  exhaustMap,
  mergeMap,
  Observable,
  OperatorFunction,
  Subject,
  switchMap,
} from 'rxjs';
import { MarbleDiagram, MarbleRun } from '../../19-rxjs-basic-operators/_shared/marbles';
import { CLICKS, REQUEST_MS } from '../_shared/flatten-lanes';
import { RequestTimeline, RequestTracker } from '../_shared/request-tracker';

type Project = (click: string) => Observable<string>;

interface Flattener {
  name: string;
  rule: string;
  tracker: RequestTracker;
  operator: (project: Project) => OperatorFunction<string, string>;
}

/** Clicks are recorded for this long, then the run ends. */
const WINDOW_MS = 2600;

/** Your clicks, through all four flattening operators at once. */
@Component({
  imports: [MarbleDiagram, RequestTimeline],
  selector: 'app-compared-demo',
  styleUrl: './compared-demo.scss',
  templateUrl: './compared-demo.html',
})
export default class ComparedDemo {
  protected readonly run = new MarbleRun();
  protected readonly flatteners: Flattener[] = [
    {
      name: 'switchMap',
      rule: 'cancels the running one',
      tracker: new RequestTracker(),
      operator: (p) => switchMap(p),
    },
    {
      name: 'mergeMap',
      rule: 'runs them all at once',
      tracker: new RequestTracker(),
      operator: (p) => mergeMap(p),
    },
    {
      name: 'concatMap',
      rule: 'queues them, in order',
      tracker: new RequestTracker(),
      operator: (p) => concatMap(p),
    },
    {
      name: 'exhaustMap',
      rule: 'ignores new ones while busy',
      tracker: new RequestTracker(),
      operator: (p) => exhaustMap(p),
    },
  ];
  protected readonly clicks = signal(0);
  private clicks$?: Subject<string>;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.timers.forEach(clearTimeout);
      this.run.stop();
    });
  }

  // A RUN: one Subject of clicks, through every operator
  private startRun(): Subject<string> {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.clicks.set(0);
    const clicks$ = new Subject<string>();
    this.clicks$ = clicks$;
    this.flatteners.forEach((f) => f.tracker.reset());
    this.run.play([
      { code: 'clicks$', source$: clicks$, input: true },
      ...this.flatteners.map((f) => ({
        code: `${f.name}((n) => request(n))`,
        source$: clicks$.pipe(
          f.operator((n) => f.tracker.request(`request ${n}`, REQUEST_MS, `r${n}`)),
        ),
      })),
    ]);
    this.timers.push(setTimeout(() => clicks$.complete(), WINDOW_MS));
    return clicks$;
  }

  // YOUR CLICKS: the first one starts a run
  protected click(): void {
    if (!this.run.running()) this.startRun();
    this.clicks.update((count) => count + 1);
    this.clicks$?.next(String(this.clicks()));
  }

  // THE EXAMPLE: the same four clicks as in the other lessons
  protected playExample(): void {
    const clicks$ = this.startRun();
    for (const [value, at] of CLICKS) {
      this.timers.push(
        setTimeout(() => {
          this.clicks.set(Number(value));
          clicks$.next(value);
        }, at),
      );
    }
  }
}
