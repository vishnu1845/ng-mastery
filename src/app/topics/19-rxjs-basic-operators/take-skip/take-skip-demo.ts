import { Component } from '@angular/core';
import {
  EMPTY,
  first,
  last,
  Observable,
  skip,
  skipWhile,
  take,
  takeLast,
  takeUntil,
  takeWhile,
  timer,
} from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { record, show } from '../../18-rxjs-subjects/_shared/record';
import { MarblePlayer } from '../_shared/marble-player';
import { emitEvery, LaneSpec } from '../_shared/marbles';

/** Which values each operator lets through, and when it completes. */
@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-take-skip-demo',
  styleUrl: './take-skip-demo.scss',
  templateUrl: './take-skip-demo.html',
})
export default class TakeSkipDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const numbers$ = emitEvery([1, 2, 3, 4, 5, 6, 7, 8], 300);
    return [
      { code: 'numbers$', source$: numbers$, input: true },
      { code: 'take(3)', source$: numbers$.pipe(take(3)) },
      { code: 'skip(3)', source$: numbers$.pipe(skip(3)) },
      { code: 'takeWhile((n) => n < 4)', source$: numbers$.pipe(takeWhile((n) => n < 4)) },
      {
        code: 'takeWhile((n) => n < 4, true)',
        source$: numbers$.pipe(takeWhile((n) => n < 4, true)),
      },
      { code: 'skipWhile((n) => n < 4)', source$: numbers$.pipe(skipWhile((n) => n < 4)) },
      { code: 'takeUntil(timer(1000))', source$: numbers$.pipe(takeUntil(timer(1000))) },
      { code: 'first((n) => n > 5)', source$: numbers$.pipe(first((n) => n > 5)) },
      { code: 'last()', source$: numbers$.pipe(last()) },
      { code: 'takeLast(2)', source$: numbers$.pipe(takeLast(2)) },
    ];
  };

  // WHEN THERE IS NOTHING TO TAKE
  protected readonly cases: Case[] = [
    { code: 'EMPTY.pipe(take(1))', run: () => this.got(EMPTY.pipe(take(1))) },
    { code: 'EMPTY.pipe(first())', run: () => this.got(EMPTY.pipe(first())) },
    {
      code: "EMPTY.pipe(first(undefined, 'none'))",
      run: () => this.got(EMPTY.pipe(first(undefined, 'none'))),
    },
    { code: 'EMPTY.pipe(last())', run: () => this.got(EMPTY.pipe(last())) },
    {
      code: 'a source that ticks forever, .pipe(take(3))',
      run: () => {
        let ticks = 0;
        let stopped = false;
        const forever$ = new Observable<number>((subscriber) => {
          // a synchronous loop that stops as soon as nobody listens
          while (!subscriber.closed) subscriber.next(++ticks);
          return () => (stopped = true);
        });
        const got: string[] = [];
        record(forever$.pipe(take(3)), got);
        return `got: ${show(got)}. The source ticked ${ticks} times, teardown ran: ${stopped}`;
      },
    },
  ];

  private got(source$: Observable<unknown>): string {
    const got: string[] = [];
    record(source$, got);
    return `got: ${show(got)}`;
  }
}
