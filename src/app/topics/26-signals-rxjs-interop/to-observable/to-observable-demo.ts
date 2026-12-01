import { HttpClient } from '@angular/common/http';
import { Component, inject, Injector, runInInjectionContext, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { User } from '@core/mock-api/mock-data';
import { debounceTime, distinctUntilChanged, Observable, of, switchMap, tap } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A signal turned into an Observable, so RxJS operators can work on it. */
@Component({
  imports: [CaseList],
  selector: 'app-to-observable-demo',
  styleUrl: './to-observable-demo.scss',
  templateUrl: './to-observable-demo.html',
})
export default class ToObservableDemo {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);

  // SIGNAL IN
  protected readonly query = signal('');
  protected readonly keystrokes = signal(0);
  protected readonly requests = signal(0);

  // RXJS IN THE MIDDLE, SIGNAL OUT
  protected readonly results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((q) => (q ? this.search(q) : of([]))),
    ),
    { initialValue: [] },
  );

  private search(q: string): Observable<User[]> {
    this.requests.update((n) => n + 1);
    return this.http.get<User[]>('api/users', { params: { q } });
  }

  protected onInput(event: Event): void {
    this.keystrokes.update((n) => n + 1);
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Subscribes to toObservable(source), runs `act`, and reports what arrived and when. */
  private async watch(act: (source: ReturnType<typeof signal<string>>) => void): Promise<string> {
    const source = signal('start');
    const seen: string[] = [];
    const observable$ = runInInjectionContext(this.injector, () => toObservable(source));
    const subscription = observable$.pipe(tap((value) => seen.push(value))).subscribe();
    const atOnce = seen.length;
    act(source);
    await pause(50);
    subscription.unsubscribe();
    return `${atOnce} values at once; after 50 ms: [${seen.map((v) => `'${v}'`).join(', ')}]`;
  }

  protected readonly cases: Case[] = [
    {
      code: "const obs$ = toObservable(source);   // source = signal('start')\nobs$.subscribe(…)",
      run: () => this.watch(() => undefined),
    },
    {
      code: "obs$.subscribe(…);\nsource.set('a'); source.set('b'); source.set('c');",
      run: () =>
        this.watch((source) => {
          source.set('a');
          source.set('b');
          source.set('c');
        }),
    },
  ];
}
