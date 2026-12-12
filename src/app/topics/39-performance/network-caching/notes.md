## Definition

The fastest request is the one you don't send. Four tools cut requests in Angular. **`shareReplay(1)`** shares one HTTP request between all subscribers and replays the answer to late ones. A **caching [[interceptor|interceptor]]** keeps GET responses in a `Map` and answers repeats without the network. **`debounceTime()`** waits until the user stops typing before searching. **[[switch-map|`switchMap()`]]** cancels the old request when a new one starts. Together they turn "a request per keystroke and per [[component|component]]" into one request per real question.

## Example

```ts
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') {
    cache.clear(); // a write can change what the GETs return
    return next(req);
  }
  const cached = cache.get(req.urlWithParams);
  if (cached) return of(cached.clone());
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) cache.set(req.urlWithParams, event.clone());
    }),
  );
};
```

## Key points

- **Measured in the demo** (each case counts the requests that really went out):

  | What                                                           | Result                                             |
  | -------------------------------------------------------------- | -------------------------------------------------- |
  | Three components call `api.list()` at the same time            | **3 requests**                                     |
  | `products$ = http.get(…).pipe(shareReplay(1))`, 3 subscribers  | **1 request** · the late subscriber got 3 products |
  | `shareReplay(1)` when the request fails, subscribe twice       | **2 requests**: an error is not cached             |
  | A cache interceptor: the same GET three times                  | **1 request** · 1 cached URL                       |
  | GET, then a POST, then the same GET                            | sent: GET, POST, GET: **a write clears the cache** |
  | Two GETs with `new HttpContext().set(CACHE, false)`            | **2 requests**: the cache was skipped              |
  | Typing "phone" (a letter every 50 ms) → `switchMap(search)`    | **5 requests sent** · 1 answer used                |
  | The same with `debounceTime(300)` and `distinctUntilChanged()` | **1 request** · 1 answer used                      |

- **`switchMap` alone** cancels the old requests, but they were already sent (measured: 5 sent). Only `debounceTime` stops them from being sent.
- **[[share-replay|`shareReplay(1)`]]** in a [[service|service]] is the simplest cache: one request for the whole app session. It never refreshes by itself, and it doesn't cache errors, so the next subscriber tries again.
- **An interceptor cache** works for every request in one place. Decide what invalidates it (any write, a time limit, a manual `clear()`), and give callers a way out with an `HttpContextToken`.
- **`HttpContextToken`** passes options to interceptors per request, without headers.
- **Other wins:** [[http-resource|`httpResource()`]] and [[rx-resource|`rxResource()`]] cancel old requests by themselves, [[preloading|preloading]] strategies fetch lazy [[route|routes]] early, and the browser HTTP cache (`Cache-Control` headers from the server) can save a request before Angular is involved.

## Say it like this

"The fastest request is the one I never send, so I cut requests in four ways: shareReplay to share one request between subscribers, a caching interceptor for repeated GETs, debounceTime for search boxes and switchMap to drop old answers. In my demo three components without sharing made three requests, and with shareReplay one. A cache interceptor answered three identical GETs with one request, and a POST cleared it. Typing phone with only switchMap still sent five requests, and adding debounceTime and distinctUntilChanged brought it down to just one request."
