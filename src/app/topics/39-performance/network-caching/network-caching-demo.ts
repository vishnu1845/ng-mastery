import {
  HttpClient,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, Injector, Provider } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  firstValueFrom,
  forkJoin,
  lastValueFrom,
  of,
  shareReplay,
  Subject,
  switchMap,
  toArray,
} from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { plural, wait } from '../../38-state-management/_shared/store-app';
import { createCacheInterceptor } from './cache-interceptor';
import { PRODUCTS_URL, ProductApi, SharedProductApi } from './product-api';
import { ProductSearch } from './product-search';

/**
 * A throwaway app with HttpClient: `before` interceptors, then a log of the requests that
 * really went out, then the fake API.
 */
async function inHttpApp<R>(
  before: HttpInterceptorFn[],
  providers: Provider[],
  run: (injector: Injector, sent: string[]) => Promise<R>,
): Promise<R> {
  const sent: string[] = [];
  const log: HttpInterceptorFn = (req, next) => {
    sent.push(`${req.method} ${req.urlWithParams}`);
    return next(req);
  };
  const appRef = await createApplication({
    providers: [
      provideHttpClient(withInterceptors([...before, log, mockApiInterceptor])),
      ...providers,
    ],
  });
  try {
    return await run(appRef.injector, sent);
  } finally {
    appRef.destroy();
  }
}

/** Types a word one letter every 50 ms, like a fast typist, into `typed`. */
async function typeWord(typed: Subject<string>, word: string): Promise<void> {
  for (let i = 1; i <= word.length; i++) {
    typed.next(word.slice(0, i));
    await wait(50);
  }
  typed.complete();
}

/** Network caching, measured: duplicate requests, shareReplay, a cache interceptor, debounce. */
@Component({
  imports: [CaseList, ProductSearch],
  selector: 'app-network-caching-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './network-caching-demo.html',
})
export default class NetworkCachingDemo {
  protected readonly cases: Case[] = [
    {
      code: 'Three components call api.list() at the same time',
      run: () =>
        inHttpApp([], [ProductApi], async (injector, sent) => {
          const api = injector.get(ProductApi);
          await firstValueFrom(forkJoin([api.list(), api.list(), api.list()]));
          return plural(sent.length, 'request');
        }),
    },
    {
      code: 'products$ = http.get(…).pipe(shareReplay(1)): three subscribers, one of them later',
      run: () =>
        inHttpApp([], [SharedProductApi], async (injector, sent) => {
          const api = injector.get(SharedProductApi);
          await firstValueFrom(forkJoin([api.products$, api.products$]));
          const late = await firstValueFrom(api.products$);
          return `${plural(sent.length, 'request')} · the late subscriber got ${late.length} products`;
        }),
    },
    {
      code: 'shareReplay(1) when the request fails (?fail=500): subscribe, then subscribe again',
      run: () =>
        inHttpApp([], [], async (injector, sent) => {
          const products$ = injector
            .get(HttpClient)
            .get('api/products?fail=500&delay=0')
            .pipe(shareReplay(1));
          const attempt = () => firstValueFrom(products$.pipe(catchError(() => of('failed'))));
          await attempt();
          await attempt();
          return `${plural(sent.length, 'request')}: an error is not cached`;
        }),
    },
    {
      code: 'A cache interceptor: the same GET three times, one after another',
      run: () => {
        const { interceptor, cache } = createCacheInterceptor();
        return inHttpApp([interceptor], [ProductApi], async (injector, sent) => {
          const api = injector.get(ProductApi);
          for (let i = 0; i < 3; i++) await firstValueFrom(api.list());
          return `${plural(sent.length, 'request')} · cached URLs: ${cache.size}`;
        });
      },
    },
    {
      code: 'The cache interceptor: GET, then a POST, then the same GET',
      run: () => {
        const { interceptor } = createCacheInterceptor();
        return inHttpApp([interceptor], [ProductApi], async (injector, sent) => {
          const api = injector.get(ProductApi);
          await firstValueFrom(api.list());
          await firstValueFrom(injector.get(HttpClient).post('api/echo?delay=0', { name: 'Goku' }));
          await firstValueFrom(api.list());
          return `sent: ${sent.map((line) => line.split(' ')[0]).join(', ')} · a write clears the cache`;
        });
      },
    },
    {
      code: 'The same GET twice with context: new HttpContext().set(CACHE, false)',
      run: () => {
        const { interceptor } = createCacheInterceptor();
        return inHttpApp([interceptor], [ProductApi], async (injector, sent) => {
          const api = injector.get(ProductApi);
          await firstValueFrom(api.list(PRODUCTS_URL, false));
          await firstValueFrom(api.list(PRODUCTS_URL, false));
          return `${plural(sent.length, 'request')}: the cache was skipped`;
        });
      },
    },
    ...[false, true].map((debounce) => ({
      code: `Typing "phone" (a letter every 50 ms) → switchMap(search)${debounce ? ' with debounceTime(300) and distinctUntilChanged()' : ''}`,
      run: () =>
        inHttpApp([], [ProductApi], async (injector, sent) => {
          const api = injector.get(ProductApi);
          const typed = new Subject<string>();
          const search = (q: string) => api.list(`api/products?page=1&limit=3&delay=100&q=${q}`);
          const results = lastValueFrom(
            (debounce
              ? typed.pipe(debounceTime(300), distinctUntilChanged(), switchMap(search))
              : typed.pipe(switchMap(search))
            ).pipe(toArray()),
          );
          await typeWord(typed, 'phone');
          const answers = await results;
          return `${plural(sent.length, 'request')} sent · ${plural(answers.length, 'answer')} used`;
        }),
    })),
  ];
}
