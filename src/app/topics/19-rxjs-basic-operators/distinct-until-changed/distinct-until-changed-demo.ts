import { Component } from '@angular/core';
import { distinct, distinctUntilChanged, distinctUntilKeyChanged } from 'rxjs';
import { MarblePlayer } from '../_shared/marble-player';
import { emitEvery, LaneSpec } from '../_shared/marbles';

interface User {
  id: number;
  name: string;
}

const showUser = (user: User) => `#${user.id}`;

/** Repeated values: which ones get through? */
@Component({
  imports: [MarblePlayer],
  selector: 'app-distinct-until-changed-demo',
  styleUrl: './distinct-until-changed-demo.scss',
  templateUrl: './distinct-until-changed-demo.html',
})
export default class DistinctUntilChangedDemo {
  // STRINGS: compared with ===
  protected readonly letterLanes = (): LaneSpec[] => {
    const letters$ = emitEvery(['a', 'a', 'b', 'b', 'a', 'c', 'c', 'a'], 300);
    return [
      { code: 'letters$', source$: letters$, input: true },
      { code: 'distinctUntilChanged()', source$: letters$.pipe(distinctUntilChanged()) },
      { code: 'distinct()', source$: letters$.pipe(distinct()) },
    ];
  };

  // OBJECTS: a new object with the same data is still a different object
  protected readonly userLanes = (): LaneSpec[] => {
    const users$ = emitEvery<User>(
      [
        { id: 1, name: 'Naruto' },
        { id: 1, name: 'Naruto' },
        { id: 2, name: 'Goku' },
        { id: 2, name: 'Goku' },
        { id: 1, name: 'Naruto' },
      ],
      350,
    );
    return [
      { code: 'users$ (a new object each time)', source$: users$, input: true, show: showUser },
      {
        code: 'distinctUntilChanged()',
        source$: users$.pipe(distinctUntilChanged()),
        show: showUser,
      },
      {
        code: 'distinctUntilChanged((a, b) => a.id === b.id)',
        source$: users$.pipe(distinctUntilChanged((a, b) => a.id === b.id)),
        show: showUser,
      },
      {
        code: "distinctUntilKeyChanged('id')",
        source$: users$.pipe(distinctUntilKeyChanged('id')),
        show: showUser,
      },
    ];
  };
}
