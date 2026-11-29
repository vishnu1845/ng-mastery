## Definition

When a request fails, [[http-client|`HttpClient`]] sends an **`HttpErrorResponse`** to the `error` callback instead of calling `next`. Its **`status`** says what went wrong: **4xx** is a problem with the request, **5xx** is a server problem, and **0** means there was no usable response at all (offline, blocked by [[cors|CORS]], cancelled). **`error`** holds the server's body, or the browser's own error.

## Example

```ts
this.http.get<User[]>('api/users').pipe(
  catchError((error: HttpErrorResponse) => {
    this.message.set(friendlyMessage(error)); // something a person can act on
    return of([]); // keep the page working
  }),
);

function friendlyMessage(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Cannot reach the server. Check your connection.';
  if (error.status === 401) return 'Your session has ended. Please log in again.';
  if (error.status === 404) return 'We could not find that.';
  if (error.status >= 500) return 'Something went wrong on our side. Please try again.';
  return 'The request failed.';
}
```

## Key points

- **Measured in the demo**, five real failures:

  | Request                      | `status` | `error` holds                     | `message` starts with                       |
  | ---------------------------- | -------- | --------------------------------- | ------------------------------------------- |
  | a file that is not there     | **404**  | the server's HTML page, as text   | "Http failure response for … 404 Not Found" |
  | `api/users?fail=500`         | **500**  | `{ message: 'Forced 500 error' }` | "Http failure response for … 500"           |
  | a port where nothing listens | **0**    | a `TypeError` from fetch          | "Http failure response for … 0 undefined"   |
  | a 200 text file read as JSON | **200**  | a `SyntaxError`                   | "Http failure **during parsing**"           |
  | `{ timeout: 1 }`             | **0**    | an `AbortError`                   | "Http failure response for (unknown url)"   |

- **Status 0 is the vague one.** No connection, CORS blocked, a timeout: all give 0, and the real reason is only in the browser console.
- **A 200 can still be an error**: the body was not valid JSON, so `ok` is `false` even with status 200. Measured with a plain text file.
- ⚠️ **`ng serve` hides 404s.** In development, a missing file is answered with `index.html` and status 200, so you get a **parse error** instead of a 404. The production server gave the real 404.
- **The server's message is in `error.error`**, not `error.message`. Angular's `message` is generic text for logs, not for users.
- **Errors end the stream**: handle them with [[catch-error|`catchError`]] (topic 22), and retry safe GETs with [[retry|`retry`]]. Global reactions, like "401 → go to login", belong in an [[interceptor|interceptor]] (topic 24).
- `statusText` is deprecated: with HTTP/2 it can say "OK" for any status. Use `status`.

## Say it like this

"A failed request sends an HttpErrorResponse to the error callback. The status tells me what happened: 4xx is the request's fault, 5xx is the server's, and 0 means no usable response, like offline, CORS or a timeout. In my demo a missing file gave 404, a dead port gave 0, and a text file read as JSON gave status 200 but still failed, as a parse error. I catch errors with catchError, show a friendly message by status, and handle global cases like 401 in an interceptor."
