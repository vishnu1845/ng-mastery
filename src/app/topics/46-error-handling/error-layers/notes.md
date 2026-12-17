## Definition

Good apps catch errors in **layers**, each one closest to where it can do something useful. An **[[interceptor]]** handles what is the same for every request, like a [[retry]] for server errors (5xx). A **[[service|service]]** turns a failed call into a safe value plus a message for people, with [[catch-error|`catchError`]]. The **router** sends failed navigations somewhere sensible with **`withNavigationErrorHandler()`**. Whatever no layer catches ends in the global [[error-handler|`ErrorHandler`]], the last safety net.

## Example

```ts
// layer 1: retry server errors, GET only, never a 4xx
export const retryInterceptor: HttpInterceptorFn = (req, next) =>
  req.method !== 'GET'
    ? next(req)
    : next(req).pipe(
        retry({
          count: 2,
          delay: (error: HttpErrorResponse, attempt) =>
            error.status >= 500 ? timer(100 * attempt) : throwError(() => error),
        }),
      );

// layer 2: the service gives the page a value it can always show
dish(url: string) {
  return this.http.get<Product>(url).pipe(
    map((product) => product.name),
    catchError((error: HttpErrorResponse) => {
      this.problem.set(messageFor(error)); // "The kitchen had a problem. Try again soon."
      return of('(nothing)');
    }),
  );
}

// layer 3: app.config.ts
provideRouter(routes, withNavigationErrorHandler(() => new RedirectCommand(inject(Router).parseUrl('/oops'))));
```

## Key points

- **Measured in the demo** (the mock API answers `?fail=` and `?flaky=`):

  | Measured                                                        | Result                                                                                |
  | --------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
  | `http.get('api/products/2?fail=500')`, no layers                | `HttpErrorResponse`, status 500, `Http failure response for …: 500 Forced 500 error`  |
  | The service's `catchError`, 500                                 | 3 attempts, the page got `(nothing)` and a message, `ErrorHandler` got nothing        |
  | `?flaky=2`: fails twice, then works                             | 3 attempts, the page got `Wireless Earbuds`                                           |
  | `?fail=404`                                                     | 1 attempt (a 4xx is not retried), message `We could not find that.`                   |
  | `?fail=503` every time                                          | 3 attempts, then the message                                                          |
  | A resolver throws, no navigation error handler                  | `navigateByUrl()` rejected with the error, url stayed `/`, `ErrorHandler` got nothing |
  | The same with `withNavigationErrorHandler(… RedirectCommand …)` | resolved `true`, url `/oops`, the oops page shows                                     |
  | `toSignal(http.get(…?fail=500))` read by a template             | no layer caught it: `ErrorHandler` got the `HttpErrorResponse`                        |

- **Retry only what can work next time,** like server errors (5xx). Never retry a 4xx, and never retry a `POST` (it could pay twice).
- **`HttpErrorResponse.status` tells you the layer:** 0 means no answer at all (offline, [[cors|CORS]], blocked), 4xx means the request was wrong, 5xx means the server failed.
- **The router does not call `ErrorHandler`** for a failed navigation: `navigateByUrl()` rejects. Without `withNavigationErrorHandler()` the user just stays on the old page. A page that fails _after_ the navigation, while it renders, is a different case: since v22.3 `withErrorBoundaries()` can show an error component in its outlet (see the next lesson).
- **Don't catch and forget.** A `catchError` that returns `EMPTY` with no message leaves a blank screen. Return a value the page can show, and tell the user.
- Each layer catches only what it understands and passes the rest on with `throwError(() => error)`.

## Say it like this

**Q: How do you structure error handling in an Angular app?**

"In layers. An interceptor retries server errors on GETs. Services use catchError to turn a failure into a safe value and a friendly message. The router's withNavigationErrorHandler redirects when a navigation fails. And a global ErrorHandler is the last safety net for everything else."
