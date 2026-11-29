import { Component } from '@angular/core';
import { map, race, timer } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { failingRequest, fakeRequest, outcome } from '../_shared/requests';

/** The first source to emit wins; the others are unsubscribed. */
@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-race-demo',
  styleUrl: './race-demo.scss',
  templateUrl: './race-demo.html',
})
export default class RaceDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const mumbai$ = fakeRequest('Mumbai', 700);
    const pune$ = fakeRequest('Pune', 300);
    const delhi$ = fakeRequest('Delhi', 500);
    return [
      { code: 'mumbai$ (700 ms)', source$: mumbai$, input: true },
      { code: 'pune$ (300 ms)', source$: pune$, input: true },
      { code: 'delhi$ (500 ms)', source$: delhi$, input: true },
      { code: 'race([mumbai$, pune$, delhi$])', source$: race([mumbai$, pune$, delhi$]) },
    ];
  };

  protected readonly cases: Case[] = [
    {
      code: 'race([mumbai$, pune$, delhi$])   // which ones were cancelled?',
      run: async () => {
        const cancelled: string[] = [];
        const result = await outcome(
          race([
            fakeRequest('Mumbai', 700, () => cancelled.push('mumbai$')),
            fakeRequest('Pune', 300, () => cancelled.push('pune$')),
            fakeRequest('Delhi', 500, () => cancelled.push('delhi$')),
          ]),
        );
        return `${result}. Cancelled: ${cancelled.join(', ')}`;
      },
    },
    {
      code: 'race([ok$ (300 ms), fails$ (100 ms)])   // an error can win too',
      run: () => outcome(race([fakeRequest('ok', 300), failingRequest('HTTP 503', 100)])),
    },
    {
      code: "race([request$ (1200 ms), timer(1000).pipe(map(() => 'timeout'))])",
      run: () =>
        outcome(race([fakeRequest('data', 1200), timer(1000).pipe(map(() => 'timeout'))]), 2500),
    },
  ];
}
