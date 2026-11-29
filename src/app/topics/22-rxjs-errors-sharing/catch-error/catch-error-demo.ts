import { Component, signal } from '@angular/core';
import {
  catchError,
  concat,
  delay,
  EMPTY,
  map,
  Observable,
  of,
  Subject,
  switchMap,
  throwError,
  timer,
} from 'rxjs';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { emitEvery, LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';

/** A pretend search API: any term with an "x" fails with HTTP 500. */
function search(term: string): Observable<string> {
  return term.includes('x')
    ? timer(150).pipe(
        map(() => {
          throw new Error('HTTP 500');
        }),
      )
    : of(`results for "${term}"`).pipe(delay(150));
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  imports: [MarblePlayer],
  selector: 'app-catch-error-demo',
  styleUrl: './catch-error-demo.scss',
  templateUrl: './catch-error-demo.html',
})
export default class CatchErrorDemo {
  // THREE WAYS TO RECOVER: a value, nothing, or a better error
  protected readonly lanes = (): LaneSpec[] => {
    const data$ = concat(
      emitEvery([1, 2], 300),
      timer(300).pipe(
        map(() => {
          throw new Error('boom');
        }),
      ),
    ) as Observable<number>;
    return [
      { code: 'data$ (fails after 2 values)', source$: data$, input: true },
      {
        code: "catchError(() => of('fallback'))",
        source$: data$.pipe(catchError(() => of('fallback'))),
      },
      { code: 'catchError(() => EMPTY)', source$: data$.pipe(catchError(() => EMPTY)) },
      {
        code: "catchError((e) => throwError(() => new Error('Could not load')))",
        source$: data$.pipe(catchError(() => throwError(() => new Error('Could not load')))),
      },
    ];
  };

  // WHERE IT GOES: outside switchMap the search dies, inside it survives
  protected readonly outer = signal<string[]>([]);
  protected readonly inner = signal<string[]>([]);
  protected readonly searching = signal(false);

  protected async searchThree(): Promise<void> {
    this.searching.set(true);
    this.outer.set([]);
    this.inner.set([]);
    const add = (list: typeof this.outer) => (line: string) =>
      list.update((lines) => [...lines, line]);

    const outerTerms = new Subject<string>();
    outerTerms
      .pipe(
        switchMap((term) => search(term)),
        catchError(() => of('fallback: search failed')),
      )
      .subscribe({
        next: add(this.outer),
        complete: () => add(this.outer)('⏹ the stream completed: search is dead'),
      });

    const innerTerms = new Subject<string>();
    innerTerms
      .pipe(
        switchMap((term) =>
          search(term).pipe(catchError(() => of(`fallback for "${term}": search failed`))),
        ),
      )
      .subscribe({
        next: add(this.inner),
        complete: () => add(this.inner)('⏹ the stream completed'),
      });

    for (const term of ['ang', 'xyz', 'forms']) {
      outerTerms.next(term);
      innerTerms.next(term);
      await wait(400);
    }
    this.searching.set(false);
  }
}
