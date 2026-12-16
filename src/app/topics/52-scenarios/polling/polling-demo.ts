import { Component, EnvironmentInjector, inject } from '@angular/core';
import { catchError, EMPTY, exhaustMap, firstValueFrom, retry, switchMap, timer } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../../36-change-detection/_shared/zone-app';
import { ScenarioApi, withApi } from '../_shared/scenario-api';
import { StockWatcher } from './stock-watcher';

const gets = (api: ScenarioApi) => api.server.log.filter((line) => line.startsWith('GET')).length;

@Component({
  selector: 'app-polling-demo',
  imports: [CaseList, StockWatcher],
  templateUrl: './polling-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class PollingDemo {
  private readonly env = inject(EnvironmentInjector);

  /** The watcher on a fresh backend, checking every 200 ms. */
  private watcher(
    run: (watcher: StockWatcher, api: ScenarioApi, destroy: () => void) => Promise<string>,
  ) {
    return withApi(this.env, {}, (api) =>
      measure(StockWatcher, api.injector, (box) => {
        box.ref.setInput('every', 200);
        return run(box.instance, api, () => box.ref.destroy());
      }),
    );
  }

  /** timer(0, 200) for 1150 ms against a server that takes 450 ms, with one flattening operator. */
  private slowServer(name: 'switchMap' | 'exhaustMap'): Promise<string> {
    return withApi(this.env, { delay: 450 }, async (api) => {
      let answers = 0;
      const check = () => api.http.get('api/products/3');
      const ticks = timer(0, 200);
      const checks =
        name === 'switchMap' ? ticks.pipe(switchMap(check)) : ticks.pipe(exhaustMap(check));
      const subscription = checks.subscribe(() => answers++);
      await wait(1150);
      subscription.unsubscribe();
      return `${name}: requests ${api.server.log.length} · answers ${answers} · cancelled ${api.server.cancelled}`;
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'Watch every 200 ms for 900 ms (stock stays 0)',
      run: () =>
        this.watcher(async (watcher, api) => {
          watcher.start();
          await wait(900);
          return `checks: ${watcher.checks()} · requests: ${gets(api)} · still watching: ${watcher.watching()}`;
        }),
    },
    {
      code: 'Another user restocks after 500 ms: takeWhile(stock === 0, true)',
      run: () =>
        this.watcher(async (watcher, api) => {
          watcher.start();
          await wait(500);
          await firstValueFrom(api.http.patch('api/products/3', { stock: 5 }));
          await wait(600);
          return `checks: ${watcher.checks()} · last stock seen: ${watcher.product()?.stock} · watching: ${watcher.watching()}`;
        }),
    },
    {
      code: 'The user leaves the page after 500 ms (the component is destroyed)',
      run: () =>
        this.watcher(async (watcher, api, destroy) => {
          watcher.start();
          await wait(500);
          const before = gets(api);
          destroy();
          await wait(600);
          return `requests before: ${before} · after destroy: ${gets(api) - before}`;
        }),
    },
    {
      code: 'Server takes 450 ms, timer every 200 ms: switchMap',
      run: () => this.slowServer('switchMap'),
    },
    {
      code: 'Server takes 450 ms, timer every 200 ms: exhaustMap',
      run: () => this.slowServer('exhaustMap'),
    },
    {
      code: 'One check fails (503), no retry or catchError',
      run: () =>
        withApi(this.env, {}, async (api) => {
          let failed = false;
          const subscription = timer(0, 200)
            .pipe(exhaustMap(() => api.http.get('api/products/3?flaky=1&key=no-retry')))
            .subscribe({ error: () => (failed = true) });
          await wait(900);
          subscription.unsubscribe();
          return `requests: ${api.server.log.length} · the polling died: ${failed}`;
        }),
    },
    {
      code: 'The same, with retry({ count: 2, delay: 50 }) on each check',
      run: () =>
        withApi(this.env, {}, async (api) => {
          let answers = 0;
          const subscription = timer(0, 200)
            .pipe(
              exhaustMap(() =>
                api.http.get('api/products/3?flaky=1&key=with-retry').pipe(
                  retry({ count: 2, delay: 50 }),
                  catchError(() => EMPTY), // still failing after 2 retries: skip this check
                ),
              ),
            )
            .subscribe(() => answers++);
          await wait(900);
          const alive = !subscription.closed;
          subscription.unsubscribe();
          return `requests: ${api.server.log.length} · answers: ${answers} · still polling: ${alive}`;
        }),
    },
  ];
}
