import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  EMPTY,
  firstValueFrom,
  interval,
  lastValueFrom,
  Observable,
  of,
  take,
  throwError,
} from 'rxjs';

interface Case {
  code: string;
  /** Resolves with the text to show. */
  run: () => Promise<string>;
}

interface Result {
  ok: boolean;
  text: string;
  ms: number;
}

/** How long a case may wait before the demo reports "still waiting". */
const PATIENCE_MS = 2000;
const STILL_WAITING = 'STILL_WAITING';

const show = (value: unknown) => JSON.stringify(value);

/** Each button awaits one Promise made from an Observable, inside try/catch. */
@Component({
  selector: 'app-observable-to-promise-demo',
  styleUrl: './observable-to-promise-demo.scss',
  templateUrl: './observable-to-promise-demo.html',
})
export default class ObservableToPromiseDemo {
  private readonly destroyRef = inject(DestroyRef);
  private ticks = 0;
  protected readonly ticksLater = signal<number | null>(null);

  /** interval(300), counting its ticks, so the demo can see when it stops. */
  private readonly counted$ = new Observable<number>((subscriber) => {
    let value = 0;
    const id = setInterval(() => {
      this.ticks++;
      subscriber.next(value++);
    }, 300);
    return () => clearInterval(id);
  });

  protected readonly cases: Case[] = [
    {
      code: 'await firstValueFrom(interval(300))',
      run: async () => {
        this.ticks = 0;
        this.ticksLater.set(null);
        const value = await firstValueFrom(this.counted$);
        // Still ticking? Look again 700 ms later
        setTimeout(() => this.ticksLater.set(this.ticks), 700);
        return show(value);
      },
    },
    {
      code: 'await lastValueFrom(of(1, 2, 3))',
      run: async () => show(await lastValueFrom(of(1, 2, 3))),
    },
    {
      code: 'await lastValueFrom(interval(300).pipe(take(3)))',
      run: async () => show(await lastValueFrom(interval(300).pipe(take(3)))),
    },
    {
      code: 'await firstValueFrom(EMPTY)',
      run: async () => show(await firstValueFrom(EMPTY)),
    },
    {
      code: "await firstValueFrom(EMPTY, { defaultValue: 'none' })",
      run: async () => show(await firstValueFrom(EMPTY, { defaultValue: 'none' })),
    },
    {
      code: "await firstValueFrom(throwError(() => new Error('Not found')))",
      run: async () => show(await firstValueFrom(throwError(() => new Error('Not found')))),
    },
    {
      code: 'await lastValueFrom(interval(300))',
      // DEMO CLEANUP: takeUntilDestroyed stops the interval when you leave the page
      run: async () =>
        show(await lastValueFrom(interval(300).pipe(takeUntilDestroyed(this.destroyRef)))),
    },
  ];

  protected readonly results = signal<Record<number, Result | 'waiting'>>({});

  protected async run(index: number): Promise<void> {
    this.results.update((results) => ({ ...results, [index]: 'waiting' }));
    const started = performance.now();
    let result: Omit<Result, 'ms'>;
    try {
      const value = await Promise.race([this.cases[index].run(), this.patience()]);
      result =
        value === STILL_WAITING
          ? { ok: false, text: `still waiting after ${PATIENCE_MS} ms (it never completes)` }
          : { ok: true, text: value };
    } catch (error) {
      result = { ok: false, text: `threw ${(error as Error).name}: ${(error as Error).message}` };
    }
    const ms = Math.round(performance.now() - started);
    this.results.update((results) => ({ ...results, [index]: { ...result, ms } }));
  }

  private patience(): Promise<string> {
    return new Promise((resolve) => setTimeout(() => resolve(STILL_WAITING), PATIENCE_MS));
  }
}
