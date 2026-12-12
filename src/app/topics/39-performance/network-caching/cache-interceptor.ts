import { HttpContextToken, HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

/** Send `new HttpContext().set(CACHE, false)` with a request to skip the cache. */
export const CACHE = new HttpContextToken<boolean>(() => true);

/** A cache for GET responses, kept in memory for the life of the app. */
export function createCacheInterceptor(): {
  interceptor: HttpInterceptorFn;
  cache: Map<string, HttpResponse<unknown>>;
} {
  const cache = new Map<string, HttpResponse<unknown>>();

  const interceptor: HttpInterceptorFn = (req, next) => {
    // A write (POST, PUT, DELETE) can change what the GETs return: forget everything
    if (req.method !== 'GET') {
      cache.clear();
      return next(req);
    }
    if (!req.context.get(CACHE)) return next(req);

    const key = req.urlWithParams;
    const cached = cache.get(key);
    if (cached) return of(cached.clone());

    return next(req).pipe(
      tap((event: HttpEvent<unknown>) => {
        if (event instanceof HttpResponse) cache.set(key, event.clone());
      }),
    );
  };

  return { interceptor, cache };
}
