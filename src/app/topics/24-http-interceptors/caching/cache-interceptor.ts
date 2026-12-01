import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { of, tap } from 'rxjs';

/** How long a cached GET stays fresh. */
export const CACHE_TTL_MS = new InjectionToken<number>('CACHE_TTL_MS', {
  factory: () => 30_000,
});

/** GET responses by URL, with the time they were stored. */
@Injectable()
export class HttpCache {
  private readonly ttl = inject(CACHE_TTL_MS);
  private readonly entries = new Map<string, { response: HttpResponse<unknown>; at: number }>();
  hits = 0;

  get(url: string): HttpResponse<unknown> | undefined {
    const entry = this.entries.get(url);
    if (!entry || Date.now() - entry.at > this.ttl) return undefined; // missing or too old
    this.hits++;
    return entry.response;
  }

  set(url: string, response: HttpResponse<unknown>): void {
    this.entries.set(url, { response, at: Date.now() });
  }

  clear(): void {
    this.entries.clear();
  }
}

/** Caches GETs. Any write (POST, PUT, PATCH, DELETE) clears the cache, so nothing stale is shown. */
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  const cache = inject(HttpCache);

  // WRITES INVALIDATE
  if (req.method !== 'GET') {
    cache.clear();
    return next(req);
  }

  // A FRESH COPY IN THE CACHE: answer without the server
  const cached = cache.get(req.urlWithParams);
  if (cached) return of(cached.clone());

  // OTHERWISE: ask the server and keep the response
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) cache.set(req.urlWithParams, event);
    }),
  );
};
