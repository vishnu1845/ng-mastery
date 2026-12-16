## Definition

A **global loading bar** shows at the top of the page while any request runs, without touching every [[component|component]]. An HTTP **[[interceptor]]** sees every request: it **counts up** when one starts and **counts down** in `finalize()`, which runs on success, error **and** cancel. A small [[service]] keeps that count in a [[signal]] and shows the bar only after **200 ms**, so fast calls don't make it flicker. Requests that shouldn't show it (polling, autosave) opt out with an [[http-context|`HttpContext`]] token.

## Example

```ts
export const SKIP_LOADER = new HttpContextToken<boolean>(() => false);

/** Counts running requests. A count, not a true/false flag: the first to finish must not hide it. */
@Service()
export class LoadingStore {
  readonly active = signal(0);
  readonly visible = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  start() {
    this.active.update((count) => count + 1);
    if (this.active() === 1) this.timer = setTimeout(() => this.visible.set(true), 200);
  }
  stop() {
    this.active.update((count) => Math.max(0, count - 1));
    if (this.active() === 0) {
      clearTimeout(this.timer);
      this.visible.set(false);
    }
  }
}

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_LOADER)) return next(req);
  const loading = inject(LoadingStore);
  loading.start();
  return next(req).pipe(finalize(() => loading.stop()));
};

// A background call that should not show the bar
this.http.get('api/notifications', { context: new HttpContext().set(SKIP_LOADER, true) });
```

## Key points

- **Measured in the demo** (each case records every change of the count):

  | Measured                                         | Result                                           |
  | ------------------------------------------------ | ------------------------------------------------ |
  | 3 requests at once: 100, 200 and 300 ms          | count 1 → 2 → 3 → 2 → 1 → 0 · bar shown → hidden |
  | One fast request (50 ms)                         | count 1 → 0 · **bar never shown**                |
  | A request that fails (500)                       | count 1 → 0 · 0 active afterwards                |
  | A request cancelled after 100 ms (`unsubscribe`) | count 1 → 0 · 1 cancelled                        |
  | A request with `SKIP_LOADER` set to true         | 0 count changes · bar not shown                  |

- **A counter, not a boolean.** With `loading = true/false`, the first of three requests to finish would hide the bar while two still run.
- **`finalize()`, not `tap()`.** `tap({ next })` misses errors and cancels, so the count would stay above 0 and the bar would spin forever. `finalize` runs for every ending.
- **Delay before showing** (200 ms here) avoids a flash on fast calls; some apps also keep the bar for a minimum time once shown.
- **Opt out per request** with `HttpContext`: background polling or autosave shouldn't block the user's view. An [[http-context|`HttpContextToken`]] is typed and stays out of the headers sent to the server.
- **Interceptor order matters** with `withInterceptors([...])`: put the loader first so it also counts time spent in later interceptors, such as retries.
- **This only counts [[http-client|`HttpClient`]] calls.** `fetch()` called by hand, [[lazy-loading|lazy-loaded]] [[chunk|chunks]] and [[websocket|WebSockets]] don't pass through interceptors. For [[route|route]] changes, show a bar from the router's `NavigationStart`/`NavigationEnd` events; for "is anything pending at all", Angular has [[pending-tasks|`PendingTasks`]].
- **Accessibility:** give the bar `role="progressbar"` and an `aria-label`, and stop the animation under [[reduced-motion|`prefers-reduced-motion`]].
- **Global vs local:** a global bar says "something is loading"; a button or a table still needs its own state ("Saving…"). Interviewers like hearing both.

## Say it like this

"I write an HTTP interceptor that increments a counter in a loading service when a request starts and decrements it in finalize, which runs on success, error and cancel. It's a counter, not a boolean, so the first request to finish doesn't hide the bar. The bar shows only after 200 milliseconds to avoid flicker, and background calls opt out with an HttpContext token. In the demo, three requests went one-two-three-two-one-zero, a fifty millisecond call never showed the bar, and failed and cancelled calls brought the count back to zero."
