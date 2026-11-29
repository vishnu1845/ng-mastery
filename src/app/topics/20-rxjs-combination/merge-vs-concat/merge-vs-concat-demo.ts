import { Component } from '@angular/core';
import { concat, interval, map, merge, Observable, timer } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { emitEvery, LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { wait } from '../_shared/requests';

/** Both at once, or one after the other. */
@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-merge-vs-concat-demo',
  styleUrl: './merge-vs-concat-demo.scss',
  templateUrl: './merge-vs-concat-demo.html',
})
export default class MergeVsConcatDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const a$ = emitEvery(['a1', 'a2', 'a3'], 300);
    const b$ = emitEvery(['b1', 'b2', 'b3'], 500);
    return [
      { code: 'a$ (every 300 ms)', source$: a$, input: true },
      { code: 'b$ (every 500 ms)', source$: b$, input: true },
      { code: 'merge(a$, b$)', source$: merge(a$, b$) },
      { code: 'concat(a$, b$)', source$: concat(a$, b$) },
      { code: 'merge(a$, b$, 1)   // one at a time', source$: merge(a$, b$, 1) },
    ];
  };

  protected readonly cases: Case[] = [
    {
      code: 'concat(a$, b$): when is b$ subscribed?',
      run: async () => {
        const started = performance.now();
        let subscribedAt = -1;
        const b$ = new Observable<string>((subscriber) => {
          subscribedAt = Math.round(performance.now() - started);
          subscriber.complete();
        });
        await new Promise<void>((resolve) =>
          concat(emitEvery(['a1', 'a2', 'a3'], 300), b$).subscribe({ complete: resolve }),
        );
        return `b$ subscribed at ${subscribedAt} ms, right after a$ completed`;
      },
    },
    {
      code: 'concat(interval(100), b$)   // the first never completes',
      run: async () => {
        let subscribed = false;
        const b$ = new Observable<string>(() => {
          subscribed = true;
        });
        const subscription = concat(interval(100), b$).subscribe();
        await wait(1000);
        subscription.unsubscribe();
        return `after 1000 ms, b$ subscribed: ${subscribed}`;
      },
    },
    {
      code: 'merge(ticker$, failsAt250$)   // one source fails',
      run: async () => {
        let stopped = false;
        const got: string[] = [];
        const ticker$ = new Observable<string>((subscriber) => {
          const id = setInterval(() => subscriber.next('tick'), 100);
          return () => {
            clearInterval(id);
            stopped = true;
          };
        });
        const fails$ = timer(250).pipe(
          map(() => {
            throw new Error('boom');
          }),
        );
        await new Promise<void>((resolve) =>
          merge(ticker$, fails$).subscribe({
            next: (value) => got.push(value),
            error: (error: Error) => {
              got.push(`error(${error.message})`);
              resolve();
            },
          }),
        );
        return `got: ${got.join(', ')}. ticker$ stopped: ${stopped}`;
      },
    },
  ];
}
