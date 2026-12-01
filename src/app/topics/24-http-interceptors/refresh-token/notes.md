## Definition

A **refresh-token flow** keeps the user logged in when the short-lived **access token** expires. The [[interceptor|interceptor]] catches the **401**, asks the server for a new access token with the long-lived **refresh token**, then **sends the original request again** with the new token. If several requests fail at once, they must all wait for **one shared** refresh call.

## Example

```ts
// auth-session.ts: ONE REFRESH CALL, shared by every waiting request
refresh(): Observable<string> {
  this.refreshing$ ??= this.http
    .post<{ token: string }>('/api/auth/refresh', { refreshToken: this.refreshToken() })
    .pipe(
      map((response) => response.token),
      tap((token) => this.token.set(token)),
      finalize(() => (this.refreshing$ = null)),
      shareReplay(1),
    );
  return this.refreshing$;
}

// refresh-interceptor.ts
export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthSession);
  return next(withToken(req, auth.token())).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) return throwError(() => error);
      return auth.refresh().pipe(
        catchError((refreshError) => {
          auth.logout(); // THE REFRESH FAILED TOO: the session is over
          return throwError(() => refreshError);
        }),
        switchMap((token) => next(withToken(req, token))), // SEND IT AGAIN, once
      );
    }),
  );
};
```

## Key points

- **Measured in the demo**, three requests sent at once with an expired token:

  | Refresh                       | Results     | `api/me` at the server   | Refresh calls       |
  | ----------------------------- | ----------- | ------------------------ | ------------------- |
  | ✅ one shared (`shareReplay`) | 3 × **200** | 6 (3 failed + 3 retried) | **1**               |
  | ❌ one per failed request     | 3 × **200** | 6                        | **3**               |
  | refresh token broken          | 3 × **401** | 3                        | +1 → **logged out** |

- **Why share it:** many servers **rotate** refresh tokens: each refresh makes the old one invalid. Three parallel refreshes would then fail, and log the user out.
- **The refresh call must skip the interceptor**, or its own 401 would trigger another refresh, in a loop. The demo's `AuthSession` uses `new HttpClient(inject(HttpBackend))`: a client built on the backend directly goes through **no** interceptors. Checking the URL (`/auth/refresh`) or an `HttpContext` token also works.
- **Retry once.** The retried request goes through `next` directly, so it can't trigger another refresh.
- **Where to keep tokens:** ideally the refresh token is an **HttpOnly cookie** the JavaScript can't read; the access token can live in memory.

## Say it like this

"When the access token expires, my interceptor catches the 401, gets a new token with the refresh token, and sends the original request again. If several requests fail together, they share one refresh call: I keep the refresh Observable with shareReplay until it finishes. In my demo three parallel requests made one refresh with sharing and three without. The refresh call uses an HttpClient built on HttpBackend, so it skips the interceptors and can't loop. If the refresh fails, I log the user out."
