import {
  HttpBackend,
  HttpClient,
  HttpErrorResponse,
  HttpEvent,
  HttpFeature,
  HttpFeatureKind,
  HttpRequest,
  provideHttpClient,
} from '@angular/common/http';
import {
  createEnvironmentInjector,
  EnvironmentInjector,
  EnvironmentProviders,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  Provider,
  runInInjectionContext,
} from '@angular/core';
import { MockDb } from '@core/mock-api/mock-db';
import { defer, finalize, from, mergeMap, Observable, tap } from 'rxjs';

/**
 * Whether components load their data by themselves after the first render (they do on the page).
 * The measured cases turn it off and call load() themselves, so each request is one they made.
 */
export const START_ON_RENDER = new InjectionToken<boolean>('START_ON_RENDER', {
  factory: () => true,
});

/** How long the scenario server takes to answer (default 30 ms). */
export const SCENARIO_DELAY = new InjectionToken<number>('SCENARIO_DELAY');

/**
 * The server at the end of one measurement: the site's mock API with its own fresh tables,
 * a short default delay, and a log of what reached it. Like a real backend, every
 * subscription is a new request, and a request dropped before its answer counts as cancelled.
 */
@Injectable()
export class ScenarioServer implements HttpBackend {
  private readonly injector = inject(Injector);
  /** Milliseconds each answer takes, unless the URL has its own ?delay=. */
  delay = inject(SCENARIO_DELAY, { optional: true }) ?? 30;
  /** "GET api/users?q=na" or "PATCH api/todos/2 {\"done\":true}", in the order they arrived. */
  readonly log: string[] = [];
  cancelled = 0;
  running = 0;
  maxRunning = 0;

  handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    return defer(() => {
      this.log.push(`${req.method} ${req.urlWithParams}${bodyText(req.body)}`);
      this.running++;
      this.maxRunning = Math.max(this.maxRunning, this.running);
      let ended = false;
      const url = new URL(req.urlWithParams, 'http://mock.local');
      const timed = url.searchParams.has('delay')
        ? req
        : req.clone({ setParams: { delay: String(this.delay) } });
      return from(import('@core/mock-api/mock-backend')).pipe(
        mergeMap(({ answer }) => runInInjectionContext(this.injector, () => answer(timed))),
        tap({ complete: () => (ended = true), error: () => (ended = true) }),
        finalize(() => {
          this.running--;
          if (!ended) this.cancelled++;
        }),
      );
    });
  }
}

export interface ScenarioApi {
  readonly injector: EnvironmentInjector;
  readonly http: HttpClient;
  readonly server: ScenarioServer;
  destroy(): void;
}

export interface ScenarioApiOptions {
  features?: HttpFeature<HttpFeatureKind>[];
  /** Services to create fresh in this injector, so they use this HttpClient. */
  providers?: (Provider | EnvironmentProviders)[];
  delay?: number;
}

/** The providers of a fresh backend: for a sandbox app, or for scenarioApi(). */
export function scenarioProviders(
  options: ScenarioApiOptions = {},
): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(...(options.features ?? [])),
    ScenarioServer,
    { provide: HttpBackend, useExisting: ScenarioServer },
    ...(options.delay === undefined ? [] : [{ provide: SCENARIO_DELAY, useValue: options.delay }]),
    { provide: START_ON_RENDER, useValue: false },
    MockDb, // a fresh copy of the tables: changes made here never reach the live demos
    ...(options.providers ?? []),
  ];
}

/** A fresh HttpClient and backend under `parent`. Destroy it when the measurement ends. */
export function scenarioApi(
  parent: EnvironmentInjector,
  options: ScenarioApiOptions = {},
): ScenarioApi {
  const injector = createEnvironmentInjector(scenarioProviders(options), parent);
  const server = injector.get(ScenarioServer);
  return { injector, http: injector.get(HttpClient), server, destroy: () => injector.destroy() };
}

/** Runs `run` with a fresh backend and always destroys it. */
export async function withApi<R>(
  parent: EnvironmentInjector,
  options: ScenarioApiOptions,
  run: (api: ScenarioApi) => R | Promise<R>,
): Promise<R> {
  const api = scenarioApi(parent, options);
  try {
    return await run(api);
  } finally {
    api.destroy();
  }
}

/** The request log without the host, for measured text. */
export function requests(server: ScenarioServer): string {
  return server.log.join(' · ') || 'no requests';
}

/** "404 todos/9 not found": an HTTP error as one short line for the screen. */
export function errorText(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const message = (error.error as { message?: string } | null)?.message ?? error.statusText;
    return `${error.status} ${message}`;
  }
  return error instanceof Error ? error.message : String(error);
}

/** A JSON body as " {...}" for the log; files and empty bodies add nothing. */
function bodyText(body: unknown): string {
  if (body == null || body instanceof Blob || body instanceof FormData) return '';
  return ` ${JSON.stringify(body)}`;
}

/** Checks `done` every 10 ms until it is true (or 3 s pass): for apps that settle on their own. */
export async function until(done: () => boolean, timeout = 3000): Promise<void> {
  const start = performance.now();
  while (!done()) {
    if (performance.now() - start > timeout) throw new Error('timed out waiting');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}
