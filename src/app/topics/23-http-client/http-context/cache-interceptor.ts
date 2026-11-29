import { HttpContextToken, HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

// THE TOKEN: off unless a request turns it on
export const CACHE = new HttpContextToken<boolean>(() => false);

/** Caches GET responses, but only for requests that set CACHE to true. */
export function cacheInterceptor(onCacheHit: () => void): HttpInterceptorFn {
  const cache = new Map<string, HttpResponse<unknown>>();

  return (req, next) => {
    if (req.method !== 'GET' || !req.context.get(CACHE)) return next(req);

    const cached = cache.get(req.urlWithParams);
    if (cached) {
      onCacheHit();
      return of(cached.clone());
    }
    return next(req).pipe(
      tap((event: HttpEvent<unknown>) => {
        if (event instanceof HttpResponse) cache.set(req.urlWithParams, event);
      }),
    );
  };
}
