import { Component, signal } from '@angular/core';
import { delay, map, Observable, of, Subject, switchMap } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { emitEvery, LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';

/** A pretend user API: answers after 300 ms. */
function getUser(id: number): Observable<string> {
  return of(['', 'Naruto', 'Goku', 'Mikasa'][id]).pipe(delay(300));
}

/** A pretend search API: short terms are slower (more results to find). */
function search(term: string): Observable<string> {
  return of(`results for "${term}"`).pipe(delay(term.length <= 2 ? 800 : 200));
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-why-flatten-demo',
  styleUrl: './why-flatten-demo.scss',
  templateUrl: './why-flatten-demo.html',
})
export default class WhyFlattenDemo {
  // MAP GIVES AN OBSERVABLE, NOT THE USER
  protected readonly lanes = (): LaneSpec[] => {
    const ids$ = emitEvery([1, 2, 3], 600);
    return [
      { code: 'ids$', source$: ids$, input: true },
      {
        code: 'ids$.pipe(map((id) => getUser(id)))',
        source$: ids$.pipe(map((id) => getUser(id))),
        show: () => 'Obs',
      },
      {
        code: 'ids$.pipe(switchMap((id) => getUser(id)))',
        source$: ids$.pipe(switchMap((id) => getUser(id))),
      },
    ];
  };

  // THE RACE: type "an", then "ang" 100 ms later
  protected readonly nestedScreen = signal('');
  protected readonly switchScreen = signal('');
  protected readonly typing = signal(false);

  protected async typeQuickly(): Promise<void> {
    this.typing.set(true);
    this.nestedScreen.set('');
    this.switchScreen.set('');

    // ❌ NESTED SUBSCRIBE: every response is shown, whichever comes last wins
    const nestedTerms = new Subject<string>();
    nestedTerms.subscribe((term) =>
      search(term).subscribe((result) => this.nestedScreen.set(result)),
    );

    // ✅ SWITCHMAP: a new term cancels the old request
    const switchTerms = new Subject<string>();
    switchTerms
      .pipe(switchMap((term) => search(term)))
      .subscribe((result) => this.switchScreen.set(result));

    nestedTerms.next('an');
    switchTerms.next('an');
    await wait(100);
    nestedTerms.next('ang');
    switchTerms.next('ang');
    await wait(1000);
    this.typing.set(false);
  }

  // NESTED SUBSCRIPTIONS CAN'T BE STOPPED FROM OUTSIDE
  protected readonly cases: Case[] = [
    {
      code: 'nested: outer.subscribe(id => getUser(id).subscribe(…)), then unsubscribe at 100 ms',
      run: async () => {
        let arrived = false;
        const ids = new Subject<number>();
        const outer = ids.subscribe((id) => getUser(id).subscribe(() => (arrived = true)));
        ids.next(1);
        await wait(100);
        outer.unsubscribe();
        await wait(400);
        return `the response still arrived: ${arrived}`;
      },
    },
    {
      code: 'switchMap: ids$.pipe(switchMap(getUser)).subscribe(…), then unsubscribe at 100 ms',
      run: async () => {
        let arrived = false;
        const ids = new Subject<number>();
        const subscription = ids
          .pipe(switchMap((id) => getUser(id)))
          .subscribe(() => (arrived = true));
        ids.next(1);
        await wait(100);
        subscription.unsubscribe();
        await wait(400);
        return `the response still arrived: ${arrived}`;
      },
    },
  ];
}
