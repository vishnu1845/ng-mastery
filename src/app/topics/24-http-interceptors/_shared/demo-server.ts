import {
  HttpBackend,
  HttpClient,
  HttpErrorResponse,
  HttpEvent,
  HttpFeature,
  HttpFeatureKind,
  HttpRequest,
  HttpResponse,
  provideHttpClient,
} from '@angular/common/http';
import {
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  Injectable,
  Injector,
  Provider,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { defer, firstValueFrom, from, mergeMap, Observable, of } from 'rxjs';

/**
 * The "server" at the end of a demo's interceptor chain: the mock API, used as the HttpBackend.
 * Every interceptor runs before it, exactly as they would before a real network call.
 * It also counts what reaches it. URLs outside "api/" get an echo of their headers.
 */
@Injectable()
export class DemoServer implements HttpBackend {
  private readonly injector = inject(Injector);
  readonly hits = signal(0);
  readonly received = signal<string[]>([]);

  handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    // DEFER: like a real backend, each subscription is a new request (a retry sends again)
    return defer(() => {
      this.hits.update((count) => count + 1);
      this.received.update((lines) => [...lines, `${req.method} ${req.urlWithParams}`]);
      if (!new URL(req.urlWithParams, 'http://demo.local').pathname.startsWith('/api/')) {
        return of(
          new HttpResponse({ body: { headers: headersOf(req) }, status: 200, url: req.url }),
        );
      }
      return from(import('@core/mock-api/mock-backend')).pipe(
        mergeMap(({ answer }) => runInInjectionContext(this.injector, () => answer(req))),
      );
    });
  }
}

function headersOf(req: HttpRequest<unknown>): Record<string, string | null> {
  return Object.fromEntries(req.headers.keys().map((key) => [key, req.headers.get(key)]));
}

export interface DemoHttp {
  http: HttpClient;
  server: DemoServer;
  injector: EnvironmentInjector;
}

/**
 * A demo's own provideHttpClient(...) setup, with DemoServer as the backend.
 * Call it in an injection context (a field or the constructor).
 */
export function demoHttp(
  features: HttpFeature<HttpFeatureKind>[] = [],
  providers: Provider[] = [],
): DemoHttp {
  const injector = createEnvironmentInjector(
    [
      provideHttpClient(...features),
      DemoServer,
      { provide: HttpBackend, useExisting: DemoServer },
      ...providers,
    ],
    inject(EnvironmentInjector),
  );
  inject(DestroyRef).onDestroy(() => injector.destroy());
  return { http: injector.get(HttpClient), server: injector.get(DemoServer), injector };
}

/** "200 {...}" or "401 Missing token": how a request ended, in one line. */
export async function outcome(request$: Observable<unknown>): Promise<string> {
  try {
    const body = await firstValueFrom(request$);
    return `200 ${JSON.stringify(body)}`;
  } catch (error) {
    if (!(error instanceof HttpErrorResponse)) throw error;
    const message = (error.error as { message?: string } | null)?.message ?? error.statusText;
    return `${error.status} ${message}`;
  }
}
