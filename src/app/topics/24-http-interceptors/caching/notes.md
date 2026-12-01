## Definition

A **caching [[interceptor|interceptor]]** keeps GET responses in memory and answers repeat requests **without calling the server**, by returning `of(cachedResponse)` instead of `next(req)`. A good cache has two rules: entries **expire** after a time (TTL), and any **write** (POST, PUT, PATCH, DELETE) **clears** it, so the app never shows stale data.

## Example

```ts
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  const cache = inject(HttpCache);

  // WRITES INVALIDATE
  if (req.method !== 'GET') {
    cache.clear();
    return next(req);
  }

  // A FRESH COPY IN THE CACHE: answer without the server
  const cached = cache.get(req.urlWithParams); // undefined when missing or older than the TTL
  if (cached) return of(cached.clone());

  // OTHERWISE: ask the server and keep the response
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) cache.set(req.urlWithParams, event);
    }),
  );
};
```

## Key points

- **Measured in the demo:** GET, GET, GET, POST, GET, GET:

  | Counter                 | Value                                                  |
  | ----------------------- | ------------------------------------------------------ |
  | Reached the server      | **3**: the first GET, the POST, the GET after the POST |
  | Answered from the cache | **3**                                                  |
  | Last result             | **9 users**: the new user showed up                    |

- **TTL, measured:** with a 300 ms TTL, a GET, a 500 ms wait and the same GET reached the server **2 times**: the entry was too old.
- **Short-circuit:** returning `of(...)` without calling `next(req)` means the interceptors after this one and the server are skipped. That is the point of a cache (lesson "Execution order").
- **Key by `urlWithParams`**, so `?page=1` and `?page=2` are different entries.
- **Don't cache everything.** Per-user or fast-changing data needs a short TTL or no cache at all; make caching opt-in per request with an `HttpContext` token if only some calls should use it (topic 23, HttpContext).
- **Alternatives:** for one [[observable|Observable]] shared by several [[component|components]], [[share-replay|`shareReplay(1)`]] in a [[service|service]] is simpler (topic 22). For data fetched during [[ssr|SSR]], Angular's built-in HTTP transfer cache reuses it on the client.

## Say it like this

"A caching interceptor answers repeat GETs from memory: if a fresh copy exists, it returns of the cached response instead of calling next, so the server is skipped. Two rules keep it correct: entries expire after a TTL, and any POST, PUT or DELETE clears the cache. In my demo, three GETs reached the server once; after a POST the cache was cleared and the next GET showed the new user. With a 300 millisecond TTL, an old entry was fetched again."
