## Definition

A **global error [[interceptor|interceptor]]** catches `HttpErrorResponse`s for every request in one place, instead of writing `catchError` in every [[service|service]]. It reacts to errors the whole app shares (401 → login page, 500 → a toast), then **re-throws** the error with `throwError`, so the [[component|component]] can still add its own handling.

## Example

```ts
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toast = inject(Toast);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) router.navigate(['/login']);
      else if (error.status === 403) toast.show('You do not have permission to do that.');
      else if (error.status === 0) toast.show('You are offline.');
      else if (error.status >= 500) toast.show('Server error. Please try again.');
      // RETHROW: the caller still gets the error (404 is left to the page)
      return throwError(() => error);
    }),
  );
};
```

## Key points

- **Measured in the demo**, loading a profile page:

  | Status                 | The interceptor did   | The page saw                          |
  | ---------------------- | --------------------- | ------------------------------------- |
  | 200                    | nothing               | `next`: 8 users                       |
  | 401                    | URL → **/login**      | `error: 401`                          |
  | 403                    | toast "no permission" | `error: 403`                          |
  | 404                    | nothing               | `error: 404`, shows "User not found"  |
  | 500                    | toast "Server error"  | `error: 500`                          |
  | 500, ❌ `return EMPTY` | toast                 | **complete only: no value, no error** |

- **Re-throw, don't swallow.** With `return EMPTY`, the page's `next` and `error` callbacks never ran, so a loading flag set in them would stay on forever.
- **Global vs local:** the interceptor handles what is the same on every page (session expired, server down, offline). Errors that mean something on one page, like a 404 for a profile or a 422 for a form, are handled there.
- **Toasting the same error twice** (once globally, once on the page) is a common bug. Let a request opt out with an `HttpContext` token (lesson "Skipping with HttpContext").
- **401 vs 403:** 401 = not logged in, or the token expired (log in again, or refresh it: lesson "Refresh token"). 403 = logged in, but not allowed.

## Say it like this

"I handle errors centrally using an HTTP interceptor so I don't repeat catchError in every service. It catches HttpErrorResponse based on status code — 401 redirects to login, 500 shows a generic error — and I always re-throw with throwError so components can still add their own local handling if needed. In my demo, an interceptor that returned EMPTY instead left the page with no value and no error, so it would wait forever."
