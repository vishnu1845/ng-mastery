import { HttpContext, withInterceptors } from '@angular/common/http';
import { Component, DestroyRef, EnvironmentInjector, inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { wait } from '../../36-change-detection/_shared/zone-app';
import { scenarioApi, ScenarioApi, withApi } from '../_shared/scenario-api';
import { loadingInterceptor, LoadingStore, SKIP_LOADER, TopLoader } from './loading';

/** The store, writing down every count and every show/hide. */
@Injectable()
class RecordingStore extends LoadingStore {
  readonly counts: number[] = [];
  readonly shown: boolean[] = [];

  override start(): void {
    super.start();
    this.counts.push(this.active());
  }

  override stop(): void {
    super.stop();
    this.counts.push(this.active());
  }

  protected override show(visible: boolean): void {
    super.show(visible);
    this.shown.push(visible);
  }
}

@Component({
  selector: 'app-global-loader-demo',
  imports: [CaseList, TopLoader],
  templateUrl: './global-loader-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class GlobalLoaderDemo {
  private readonly env = inject(EnvironmentInjector);
  /** The live buttons' HttpClient: the interceptor feeds the site-wide LoadingStore the bar reads. */
  private readonly live = scenarioApi(this.env, {
    features: [withInterceptors([loadingInterceptor])],
  });
  protected readonly store = inject(LoadingStore);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.live.destroy());
  }

  protected send(delays: number[], skip = false): void {
    const context = new HttpContext().set(SKIP_LOADER, skip);
    for (const delay of delays)
      this.live.http.get(`api/todos?delay=${delay}`, { context }).subscribe();
  }

  /** A fresh backend with the interceptor and a recording store. */
  private recorded(
    run: (api: ScenarioApi, store: RecordingStore) => Promise<string>,
  ): Promise<string> {
    return withApi(
      this.env,
      {
        features: [withInterceptors([loadingInterceptor])],
        providers: [{ provide: LoadingStore, useClass: RecordingStore }],
      },
      (api) => run(api, api.injector.get(LoadingStore) as RecordingStore),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: '3 requests at once: 100, 200 and 300 ms',
      run: () =>
        this.recorded(async (api, store) => {
          await Promise.all(
            [100, 200, 300].map((delay) =>
              firstValueFrom(api.http.get(`api/todos?delay=${delay}`)),
            ),
          );
          return `count: ${store.counts.join(' → ')} · bar: ${store.shown.map((on) => (on ? 'shown' : 'hidden')).join(' → ')}`;
        }),
    },
    {
      code: 'One fast request (50 ms)',
      run: () =>
        this.recorded(async (api, store) => {
          await firstValueFrom(api.http.get('api/todos?delay=50'));
          await wait(250);
          return `count: ${store.counts.join(' → ')} · bar shown: ${store.shown.includes(true)}`;
        }),
    },
    {
      code: 'A request that fails (500)',
      run: () =>
        this.recorded(async (api, store) => {
          await firstValueFrom(api.http.get('api/todos?fail=500')).catch(() => null);
          return `count: ${store.counts.join(' → ')} · active now: ${store.active()}`;
        }),
    },
    {
      code: 'A request cancelled after 100 ms (unsubscribe)',
      run: () =>
        this.recorded(async (api, store) => {
          const subscription = api.http.get('api/todos?delay=1000').subscribe();
          await wait(100);
          subscription.unsubscribe();
          return `count: ${store.counts.join(' → ')} · cancelled: ${api.server.cancelled}`;
        }),
    },
    {
      code: 'A background request with new HttpContext().set(SKIP_LOADER, true)',
      run: () =>
        this.recorded(async (api, store) => {
          const context = new HttpContext().set(SKIP_LOADER, true);
          await firstValueFrom(api.http.get('api/todos?delay=300', { context }));
          return `count changes: ${store.counts.length} · bar shown: ${store.shown.includes(true)}`;
        }),
    },
  ];
}
