import { Component, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../_shared/marble-player';
import { emitEvery, LaneSpec } from '../_shared/marbles';
import { debug, filterNil, multiplyBy, multiplyByLeaky, searchTerm } from './operators';

/** A source that only notes when it is stopped. Nothing to leak, so the demo is safe. */
function watchedSource(onStop: () => void): Observable<number> {
  return new Observable<number>((subscriber) => {
    subscriber.next(1);
    return onStop;
  });
}

@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-custom-operator-demo',
  styleUrl: './custom-operator-demo.scss',
  templateUrl: './custom-operator-demo.html',
})
export default class CustomOperatorDemo {
  protected readonly debugLines = signal<string[]>([]);

  // OUR OPERATORS, used like the built-in ones
  protected readonly numberLanes = (): LaneSpec[] => {
    this.debugLines.set([]);
    const maybe$ = emitEvery([3, null, 4, undefined, 5], 350);
    const log = (line: string) => this.debugLines.update((lines) => [...lines, line]);
    return [
      { code: 'maybe$', source$: maybe$, input: true },
      { code: 'filterNil()', source$: maybe$.pipe(filterNil()) },
      { code: 'filterNil(), multiplyBy(10)', source$: maybe$.pipe(filterNil(), multiplyBy(10)) },
      {
        code: "filterNil(), debug('n')",
        source$: maybe$.pipe(filterNil(), debug('n', log)),
      },
    ];
  };

  protected readonly searchLanes = (): LaneSpec[] => {
    const typed$ = emitEvery([' A', 'An', 'ang ', 'ANG', 'angu', 'Angu'], 300);
    return [
      { code: 'typed$', source$: typed$, input: true },
      { code: 'searchTerm(2)', source$: typed$.pipe(searchTerm(2)) },
    ];
  };

  // RETURN THE INNER SUBSCRIPTION, OR THE SOURCE NEVER STOPS
  protected readonly cases: Case[] = [
    {
      code: 'source$.pipe(multiplyBy(10)).subscribe().unsubscribe()',
      run: () => {
        let stopped = false;
        watchedSource(() => (stopped = true))
          .pipe(multiplyBy(10))
          .subscribe()
          .unsubscribe();
        return `source teardown ran: ${stopped}`;
      },
    },
    {
      code: 'source$.pipe(multiplyByLeaky(10)).subscribe().unsubscribe()',
      run: () => {
        let stopped = false;
        watchedSource(() => (stopped = true))
          .pipe(multiplyByLeaky(10))
          .subscribe()
          .unsubscribe();
        return `source teardown ran: ${stopped}`;
      },
    },
  ];
}
