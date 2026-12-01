## Definition

Global [[interceptor|interceptors]] run for **every** request, but some requests need an exception: a background refresh shouldn't show the spinner, a form wants to show its own error instead of a toast. You mark those requests with an **`HttpContextToken`**, and the interceptor checks it with **`req.context.get(TOKEN)`** and skips its work.

## Example

```ts
// THE TOKENS: false by default, so every request gets the normal behaviour
export const SKIP_LOADER = new HttpContextToken<boolean>(() => false);
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_LOADER)) return next(req); // a background request: no spinner
  const loader = inject(Loader);
  loader.show();
  return next(req).pipe(finalize(() => loader.hide()));
};

// THE REQUEST opts out
this.http.get('/api/notifications', {
  context: new HttpContext().set(SKIP_LOADER, true),
});
```

## Key points

- **Measured in the demo**, with a loader and an error-toast interceptor:

  | Request                            | Result                                          |
  | ---------------------------------- | ----------------------------------------------- |
  | Load users                         | spinner **visible**                             |
  | the same, `SKIP_LOADER: true`      | **no spinner**                                  |
  | Save, fails with 422               | toast "Error 422", no page message              |
  | the same, `SKIP_ERROR_TOAST: true` | **no toast**; the page shows "Name is required" |

- **Default `false`**, so forgetting the context means normal behaviour. Only the exceptions set it.
- **Context vs a header:** a custom header like `X-Skip-Loader` would also reach the server (and may trigger a [[cors|CORS]] preflight). Context never leaves the browser.
- **Common tokens:** `SKIP_LOADER`, `SKIP_ERROR_TOAST`, `SKIP_AUTH` (login, public endpoints), `CACHE` or `CACHE_TTL`, `RETRY_COUNT`.
- **One token per file, exported once.** Tokens are matched by object, not by name (topic 23, HttpContext).
- **Wrap it for callers:** a helper like `skipLoader()` that returns `new HttpContext().set(SKIP_LOADER, true)` keeps call sites short.

## Say it like this

"Global interceptors run for every request, so for the exceptions I use HttpContext. I create tokens like SKIP_LOADER or SKIP_ERROR_TOAST with a default of false, set them on the requests that need it, and the interceptor checks req.context.get and skips its work. In my demo, a background refresh with SKIP_LOADER showed no spinner, and a failed save with SKIP_ERROR_TOAST showed the form's own message instead of a global toast. Unlike a header, context is never sent to the server."
