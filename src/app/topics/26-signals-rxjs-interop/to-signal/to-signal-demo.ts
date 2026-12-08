import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  inject,
  Injector,
  PLATFORM_ID,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  BehaviorSubject,
  defer,
  interval,
  map,
  NEVER,
  Observable,
  of,
  throwError,
  timer,
} from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** An Observable turned into a signal: what you read before, during and after it emits. */
@Component({
  imports: [CaseList],
  selector: 'app-to-signal-demo',
  styleUrl: './to-signal-demo.scss',
  templateUrl: './to-signal-demo.html',
})
export default class ToSignalDemo {
  private readonly injector = inject(Injector);

  // A LIVE FEED: a new price every second, starting at 1 s (only in the browser, not while prerendering)
  private readonly price$ = isPlatformBrowser(inject(PLATFORM_ID))
    ? interval(1000).pipe(map((n) => 2400 + ((n * 37) % 90)))
    : NEVER;
  protected readonly price = toSignal(this.price$, { initialValue: null });
  protected readonly change = computed(() => {
    const price = this.price();
    return price === null ? 'waiting for the first price…' : `₹${price}`;
  });

  /** Runs toSignal in this component's injection context, like a field would. */
  private make<T>(create: () => () => T): () => T {
    return runInInjectionContext(this.injector, create);
  }

  protected readonly cases: Case[] = [
    {
      code: "const status = toSignal(timer(300).pipe(map(() => 'loaded')));\nstatus()   // read at once",
      run: async () => {
        const value = this.make(() => toSignal(timer(300).pipe(map(() => 'loaded'))));
        const atOnce = value();
        await pause(400);
        return `${atOnce} at once, ${value()} after 400 ms`;
      },
    },
    {
      code: "toSignal(timer(300).pipe(map(() => 'loaded')), { initialValue: 'loading' })",
      run: async () => {
        const value = this.make(() =>
          toSignal(timer(300).pipe(map(() => 'loaded')), { initialValue: 'loading' }),
        );
        const atOnce = value();
        await pause(400);
        return `${atOnce} at once, ${value()} after 400 ms`;
      },
    },
    {
      code: "const user$ = new BehaviorSubject('Naruto');\ntoSignal(user$, { requireSync: true })",
      run: () => {
        const user$ = new BehaviorSubject('Naruto');
        const user = this.make(() => toSignal(user$, { requireSync: true }));
        return `"${user()}" at once, typed Signal<string> (no undefined)`;
      },
    },
    {
      code: 'toSignal(timer(300), { requireSync: true })   // ❌ async',
      run: () => {
        const value = this.make(() => toSignal(timer(300), { requireSync: true }));
        return String(value());
      },
    },
    {
      code: "const total = toSignal(throwError(() => new Error('API down')));\ntotal()",
      run: () => {
        const total = this.make(() => toSignal(throwError(() => new Error('API down'))));
        return String(total());
      },
    },
    {
      code: '// never read\nconst users = toSignal(http.get(…));',
      run: async () => {
        let subscriptions = 0;
        const request$ = defer(() => {
          subscriptions++;
          return of(['Naruto', 'Goku']);
        });
        this.make(() => toSignal(request$)); // created, never read
        await pause(50);
        return `subscribed ${subscriptions} time: toSignal subscribes as soon as it is created`;
      },
    },
    {
      code: 'items = computed(() => toSignal(feed$)())   // ❌ inside a reactive context',
      run: () => {
        let subscriptions = 0;
        const feed$ = new Observable<number>((subscriber) => {
          subscriptions++;
          subscriber.next(subscriptions);
        });
        const page = signal(1);
        const items = this.make(() =>
          computed(() => {
            void page(); // re-run on every page change
            return toSignal(feed$, { manualCleanup: true })();
          }),
        );
        items();
        page.set(2);
        items();
        page.set(3);
        items();
        return `3 reads, ${subscriptions} subscriptions: a new one on every run`;
      },
    },
  ];
}
