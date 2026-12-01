import { HttpClient } from '@angular/common/http';
import { Component, effect, inject, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { filter, map, Observable, switchMap } from 'rxjs';

/** The mock server's echo route answers with the request's params. */
interface Echo {
  params: { q: string };
}

// "a" is slow, "ab" is fast: the older answer arrives last
const DELAY: Record<string, number> = { a: 900, ab: 200 };

/** The same search two ways: signals + an effect, and signals + RxJS switchMap. */
@Component({
  selector: 'app-when-to-use-demo',
  styleUrl: './when-to-use-demo.scss',
  templateUrl: './when-to-use-demo.html',
})
export default class WhenToUseDemo {
  private readonly http = inject(HttpClient);

  // ONE QUERY, TWO PIPELINES
  protected readonly query = signal('');
  protected readonly running = signal(false);

  // 1. SIGNALS ONLY: an effect starts a request for every query
  protected readonly effectResult = signal('…');
  protected readonly effectArrivals = signal<string[]>([]);

  // 2. RXJS IN THE MIDDLE: switchMap cancels the older request
  protected readonly rxArrivals = signal<string[]>([]);
  protected readonly rxResult = toSignal(
    toObservable(this.query).pipe(
      filter(Boolean),
      switchMap((q) => this.search(q)),
      map((q) => {
        this.rxArrivals.update((list) => [...list, q]);
        return `results for "${q}"`;
      }),
    ),
    { initialValue: '…' },
  );

  constructor() {
    effect(() => {
      const q = this.query();
      if (!q) return;
      untracked(() =>
        this.search(q).subscribe((answered) => {
          this.effectArrivals.update((list) => [...list, answered]);
          this.effectResult.set(`results for "${answered}"`);
        }),
      );
    });
  }

  private search(q: string): Observable<string> {
    return this.http
      .get<Echo>('api/echo', { params: { q, delay: DELAY[q] ?? 300 } })
      .pipe(map((echo) => echo.params.q));
  }

  /** Types "a", then "ab" 100 ms later, like a quick typist. */
  protected async type(): Promise<void> {
    this.running.set(true);
    this.effectResult.set('…');
    this.effectArrivals.set([]);
    this.rxArrivals.set([]);
    this.query.set('');
    await new Promise((resolve) => setTimeout(resolve, 50));
    this.query.set('a');
    await new Promise((resolve) => setTimeout(resolve, 100));
    this.query.set('ab');
    await new Promise((resolve) => setTimeout(resolve, 1100));
    this.running.set(false);
  }
}
