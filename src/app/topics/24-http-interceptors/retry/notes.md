## Definition

A **retry [[interceptor|interceptor]]** sends a failed request again, for the whole app. It should retry only when a second try can help: **safe requests** (GET) that failed with **status 0 or 5xx**, a few times, with a growing wait. A 4xx error, or a POST, goes straight to the caller.

## Example

```ts
/** Only errors that might go away: no connection (0) or a server problem (5xx). */
function canRetry(error: unknown): boolean {
  return error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500);
}

export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  // ONLY SAFE REQUESTS: a retried POST could create the order twice
  if (req.method !== 'GET') return next(req);

  return next(req).pipe(
    retry({
      count: 2,
      delay: (error, retryCount) =>
        canRetry(error) ? timer(retryCount * 300) : throwError(() => error),
    }),
  );
};
```

## Key points

- **Measured in the demo**, counting the requests that reached the mock server:

  | Request                               | Result  | The server saw it |
  | ------------------------------------- | ------- | ----------------- |
  | GET, fails twice with 503, then works | **200** | **3 times**       |
  | GET, the server stays down            | 503     | 3 times           |
  | POST, fails once                      | 503     | **1 time**        |
  | GET a missing user (404)              | 404     | **1 time**        |

- **The `delay` function decides.** Returning `timer(...)` means "try again after this wait"; returning `throwError` means "stop now". So the 404 was not retried at all.
- **Why GET only:** if a POST timed out, the server may already have saved it. A retry would create the order **twice**. Retry writes only if the API supports an idempotency key.
- **Each retry is a new request**, because `retry` subscribes to `next(req)` again and [[http-client|`HttpClient`]] [[observable|Observables]] are cold ([[retry|retry]] in topic 22).
- **Order with other interceptors:** put retry **after** the loader and logging interceptors in the array. Interceptors after a retry don't run again, but their `finalize` runs once per try, so a loader placed there would call `hide()` three times for one `show()` (lesson "Execution order").

## Say it like this

"A retry interceptor sends failed requests again for the whole app, but only when it can help: GETs that failed with status 0 or a 5xx, a couple of times with a growing delay. I use retry with a delay function that returns a timer to try again, or throwError to stop. In my demo a GET that failed twice succeeded on the third try, while a 404 and a failed POST reached the server only once, because retrying a POST could create the same order twice."
