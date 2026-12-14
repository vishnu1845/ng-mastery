import {
  HttpBackend,
  HttpEvent,
  HttpRequest,
  provideHttpClient,
  withFetch,
} from '@angular/common/http';
import { inject, Injectable, Injector, runInInjectionContext, signal } from '@angular/core';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';
import { Observable, throwError } from 'rxjs';

/**
 * The "network" of this lesson: the fake API, counted. It sits where the real backend sits, after
 * the transfer cache, so a request answered from the cache never gets here.
 */
@Injectable()
export class CountingBackend implements HttpBackend {
  private readonly injector = inject(Injector);
  readonly calls = signal(0);

  handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    this.calls.update((calls) => calls + 1);
    // The demo frame reads the browser's count from here
    if (typeof window !== 'undefined') {
      (window as { backendCalls?: number }).backendCalls = this.calls();
    }
    return runInInjectionContext(this.injector, () =>
      mockApiInterceptor(req, () => throwError(() => new Error(`no fake API for ${req.url}`))),
    );
  }
}

/** This lesson's HttpClient (route providers): the root's transfer cache, then the counted backend. */
export const countedHttp = [
  provideHttpClient(withFetch()),
  CountingBackend,
  { provide: HttpBackend, useExisting: CountingBackend },
];
