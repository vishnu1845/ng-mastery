import { Component } from '@angular/core';
import { filter, map, Observable, of } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../_shared/marble-player';
import { emitEvery, LaneSpec } from '../_shared/marbles';

interface User {
  name: string;
  active: boolean;
}

const USERS: User[] = [
  { name: 'Naruto', active: true },
  { name: 'Goku', active: false },
  { name: 'Mikasa', active: true },
];

/** The same numbers through map, filter, and both. */
@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-map-filter-demo',
  styleUrl: './map-filter-demo.scss',
  templateUrl: './map-filter-demo.html',
})
export default class MapFilterDemo {
  // ONE VALUE IN, ONE OUT / ONLY THE ONES THAT PASS
  protected readonly lanes = (): LaneSpec[] => {
    const numbers$ = emitEvery([1, 2, 3, 4, 5, 6, 7, 8], 300);
    return [
      { code: 'numbers$', source$: numbers$, input: true },
      { code: 'map((n) => n * 10)', source$: numbers$.pipe(map((n) => n * 10)) },
      { code: 'filter((n) => n % 2 === 0)', source$: numbers$.pipe(filter((n) => n % 2 === 0)) },
      {
        code: 'filter(even), then map(× 10)',
        source$: numbers$.pipe(
          filter((n) => n % 2 === 0),
          map((n) => n * 10),
        ),
      },
      { code: 'map((n, index) => index)', source$: numbers$.pipe(map((_, index) => index)) },
    ];
  };

  // A STREAM OF ARRAYS: RxJS map gets the whole array, Array map goes inside it
  protected readonly arrayCases: Case[] = [
    {
      code: 'users$.pipe(map((users) => users.length))',
      run: () => this.first(of(USERS).pipe(map((users) => users.length))),
    },
    {
      code: 'users$.pipe(map((users) => users.map((u) => u.name)))',
      run: () => this.first(of(USERS).pipe(map((users) => users.map((u) => u.name)))),
    },
    {
      code: 'users$.pipe(map((users) => users.filter((u) => u.active)))',
      run: () =>
        this.first(
          of(USERS).pipe(
            map((users) => users.filter((u) => u.active)),
            map((users) => users.map((u) => u.name)),
          ),
        ),
    },
    {
      code: 'users$.pipe(filter((users) => users.length > 5))',
      run: () => this.first(of(USERS).pipe(filter((users) => users.length > 5))),
    },
  ];

  /** of() is synchronous: subscribing collects everything at once. */
  private first(source$: Observable<unknown>): string {
    const values: string[] = [];
    source$.subscribe((value) => values.push(JSON.stringify(value)));
    return values.length ? `emitted ${values.join(', ')}` : 'emitted nothing';
  }
}
