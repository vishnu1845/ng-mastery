import { Component } from '@angular/core';
import { combineLatest, interval, of, zip } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { emitEvery, LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { joined, outcome } from '../_shared/requests';

/** zip pairs values by position: 1st with 1st, 2nd with 2nd. */
@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-zip-demo',
  styleUrl: './zip-demo.scss',
  templateUrl: './zip-demo.html',
})
export default class ZipDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const a$ = emitEvery(['a1', 'a2', 'a3', 'a4'], 300);
    const b$ = emitEvery(['b1', 'b2', 'b3'], 700);
    return [
      { code: 'a$ (every 300 ms, 4 values)', source$: a$, input: true },
      { code: 'b$ (every 700 ms, 3 values)', source$: b$, input: true },
      { code: 'zip([a$, b$])', source$: zip([a$, b$]), show: joined },
      {
        code: 'combineLatest([a$, b$])   // for comparison',
        source$: combineLatest([a$, b$]),
        show: joined,
      },
    ];
  };

  // SPACING VALUES OUT: pair each name with a tick
  protected readonly spacedLanes = (): LaneSpec[] => {
    const names$ = of('Naruto', 'Goku', 'Mikasa');
    return [
      { code: "of('Naruto', 'Goku', 'Mikasa')   // all at once", source$: names$, input: true },
      {
        code: 'zip([names$, interval(500)])',
        source$: zip([names$, interval(500)]),
        show: (pair: [string, number]) => pair[0],
      },
    ];
  };

  protected readonly cases: Case[] = [
    {
      code: "zip([of(1, 2, 3), of('a', 'b')])",
      run: () => outcome(zip([of(1, 2, 3), of('a', 'b')])),
    },
  ];
}
