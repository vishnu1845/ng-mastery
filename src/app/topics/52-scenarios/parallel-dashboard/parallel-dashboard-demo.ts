import { HttpInterceptorFn, withInterceptors } from '@angular/common/http';
import { Component, EnvironmentInjector, inject } from '@angular/core';
import {
  concatMap,
  EMPTY,
  firstValueFrom,
  forkJoin,
  from,
  map,
  merge,
  Observable,
  toArray,
} from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { errorText, ScenarioApi, withApi } from '../_shared/scenario-api';
import { Dashboard, tile } from './dashboard';

/** How long each collection takes to answer, like four services of different speeds. */
const DELAYS: Record<string, number> = { users: 200, products: 400, posts: 600, todos: 100 };
const COLLECTIONS = Object.keys(DELAYS);
const SUM = Object.values(DELAYS).reduce((sum, ms) => sum + ms, 0);

/** Sets each collection's delay; with `failPosts`, posts fails after 50 ms. */
const speeds =
  (failPosts = false): HttpInterceptorFn =>
  (req, next) => {
    const name = req.url.split('/')[1];
    if (failPosts && name === 'posts') {
      return next(req.clone({ setParams: { delay: '50', fail: '500' } }));
    }
    return next(req.clone({ setParams: { delay: String(DELAYS[name] ?? 30) } }));
  };

@Component({
  selector: 'app-parallel-dashboard-demo',
  imports: [CaseList, Dashboard],
  templateUrl: './parallel-dashboard-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class ParallelDashboardDemo {
  private readonly env = inject(EnvironmentInjector);

  private api<R>(run: (api: ScenarioApi) => Promise<R>, failPosts = false): Promise<R> {
    return withApi(this.env, { features: [withInterceptors([speeds(failPosts)])] }, run);
  }

  /** One GET per collection, as cold observables. */
  private calls(api: ScenarioApi): Observable<string>[] {
    return COLLECTIONS.map((name) => api.http.get<unknown[]>(`api/${name}`).pipe(map(() => name)));
  }

  protected readonly cases: Case[] = [
    {
      code: 'Dashboard.load(): forkJoin of 4 calls (200, 400, 600 and 100 ms)',
      run: () =>
        this.api((api) =>
          measure(Dashboard, api.injector, async (box) => {
            const started = performance.now();
            await box.instance.load();
            const took = performance.now() - started;
            return `running at once: ${api.server.maxRunning} · done in under 900 ms: ${took < 900} (slowest call 600 ms, sum ${SUM} ms)`;
          }),
        ),
    },
    {
      code: 'The same 4 calls one after another: from(calls).pipe(concatMap(call => call))',
      run: () =>
        this.api(async (api) => {
          const started = performance.now();
          await firstValueFrom(
            from(this.calls(api)).pipe(
              concatMap((call) => call),
              toArray(),
            ),
          );
          const took = performance.now() - started;
          return `running at once: ${api.server.maxRunning} · took at least the sum (${SUM} ms): ${took >= SUM}`;
        }),
    },
    {
      code: 'posts fails after 50 ms: forkJoin with no catchError',
      run: () =>
        this.api(async (api) => {
          const [users, products, posts, todos] = this.calls(api);
          let result = '';
          try {
            await firstValueFrom(forkJoin({ users, products, posts, todos }));
          } catch (error) {
            result = `forkJoin failed: ${errorText(error)}`;
          }
          return `${result} · cancelled calls: ${api.server.cancelled}`;
        }, true),
    },
    {
      code: 'posts fails after 50 ms: each call wrapped in tile() (catchError inside)',
      run: () =>
        this.api(
          (api) =>
            measure(Dashboard, api.injector, async (box) => {
              await box.instance.load();
              const data = box.instance.data()!;
              const line = (name: keyof typeof data) =>
                data[name].error
                  ? `${name}: ${data[name].error}`
                  : `${name}: ${data[name].data!.length}`;
              return `${line('users')} · ${line('products')} · ${line('posts')} · ${line('todos')}`;
            }),
          true,
        ),
    },
    {
      code: 'Arrival order: forkJoin vs merge (each widget shows when its call answers)',
      run: () =>
        this.api(async (api) => {
          const joined = await firstValueFrom(forkJoin(this.calls(api)).pipe(toArray()));
          const merged = await firstValueFrom(merge(...this.calls(api)).pipe(toArray()));
          return `forkJoin: ${joined.length} emission with all 4 · merge: ${merged.join(' → ')}`;
        }),
    },
    {
      code: 'forkJoin({ users, cached: EMPTY }): one source completes without a value',
      run: () =>
        this.api(async (api) => {
          let nexts = 0;
          let completed = false;
          await new Promise<void>((resolve) =>
            forkJoin({ users: tile(api.http.get('api/users')), cached: EMPTY }).subscribe({
              next: () => nexts++,
              complete: () => {
                completed = true;
                resolve();
              },
            }),
          );
          return `next() called: ${nexts} times · complete: ${completed}`;
        }),
    },
  ];
}
