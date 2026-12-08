import { Component, signal } from '@angular/core';
import { concat, EMPTY, forkJoin, interval, toArray } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MarblePlayer } from '../../19-rxjs-basic-operators/_shared/marble-player';
import { LaneSpec } from '../../19-rxjs-basic-operators/_shared/marbles';
import { failingRequest, fakeRequest, joined, outcome } from '../_shared/requests';

/** Three requests at once, one answer when all of them are done. */
@Component({
  imports: [MarblePlayer, CaseList],
  selector: 'app-fork-join-demo',
  styleUrl: './fork-join-demo.scss',
  templateUrl: './fork-join-demo.html',
})
export default class ForkJoinDemo {
  protected readonly lanes = (): LaneSpec[] => {
    const user$ = fakeRequest('Naruto', 400);
    const orders$ = fakeRequest(3, 900);
    const settings$ = fakeRequest('dark', 600);
    return [
      { code: 'user$ (400 ms)', source$: user$, input: true },
      { code: 'orders$ (900 ms)', source$: orders$, input: true },
      { code: 'settings$ (600 ms)', source$: settings$, input: true },
      {
        code: 'forkJoin([user$, orders$, settings$])',
        source$: forkJoin([user$, orders$, settings$]),
        show: joined,
      },
    ];
  };

  // ONE BY ONE VS ALL AT ONCE: the same three requests
  protected readonly timings = signal<{ oneByOne: number | null; together: number | null }>({
    oneByOne: null,
    together: null,
  });
  protected readonly loading = signal(false);

  protected async loadDashboard(): Promise<void> {
    this.loading.set(true);
    this.timings.set({ oneByOne: null, together: null });
    const requests = () => [
      fakeRequest('Naruto', 400),
      fakeRequest(3, 900),
      fakeRequest('dark', 600),
    ];

    let started = performance.now();
    await new Promise((resolve) =>
      concat(...requests())
        .pipe(toArray())
        .subscribe(resolve),
    );
    const oneByOne = Math.round(performance.now() - started);
    this.timings.set({ oneByOne, together: null });

    started = performance.now();
    await new Promise((resolve) => forkJoin(requests()).subscribe(resolve));
    this.timings.set({ oneByOne, together: Math.round(performance.now() - started) });
    this.loading.set(false);
  }

  // THE EDGE CASES
  protected readonly cases: Case[] = [
    {
      code: 'forkJoin({ user: user$, count: count$ })',
      run: () =>
        outcome(forkJoin({ user: fakeRequest('Naruto', 400), count: fakeRequest(3, 200) })),
    },
    {
      code: 'forkJoin([user$ (400), orders$ (900), fails$ (300)])',
      run: async () => {
        const cancelled: string[] = [];
        const result = await outcome(
          forkJoin([
            fakeRequest('Naruto', 400, () => cancelled.push('user$')),
            fakeRequest(3, 900, () => cancelled.push('orders$')),
            failingRequest('HTTP 500', 300),
          ]),
        );
        return `${result}. Cancelled: ${cancelled.join(', ')}`;
      },
    },
    {
      code: 'forkJoin([user$, EMPTY])',
      run: () => outcome(forkJoin([fakeRequest('Naruto', 200), EMPTY])),
    },
    {
      code: 'forkJoin([])',
      run: () => outcome(forkJoin([])),
    },
    {
      code: 'forkJoin([user$, interval(100)])',
      run: () => outcome(forkJoin([fakeRequest('Naruto', 200), interval(100)]), 1500),
    },
  ];
}
