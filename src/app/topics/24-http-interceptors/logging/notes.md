## Definition

A **logging [[interceptor|interceptor]]** records every request in one place: the method, the URL, the status and how long it took. It does not change the request; it watches the response with **`tap`** and writes the line in **`finalize`**, which runs on success, error **and** cancel.

## Example

```ts
export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const started = performance.now();
  let status = 'cancelled';

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) status = String(event.status);
      },
      error: (error: HttpErrorResponse) => (status = `${error.status} error`),
    }),
    // FINALIZE runs on success, error and cancel
    finalize(() => {
      const ms = Math.round(performance.now() - started);
      console.log(`${req.method} ${req.urlWithParams} → ${status} in ${ms} ms`);
    }),
  );
};
```

## Key points

- **Measured in the demo:**

  | Request                     | Logged                                           |
  | --------------------------- | ------------------------------------------------ |
  | GET users                   | `GET api/users → 200 in 411 ms`                  |
  | GET, slow                   | `GET api/users?delay=1200 → 200 in 1213 ms`      |
  | GET a missing user          | `GET api/users/99 → 404 error in 412 ms`         |
  | POST a todo                 | `POST api/todos → 201 in 411 ms`                 |
  | GET, unsubscribed at 300 ms | `GET api/users?delay=1500 → cancelled in 300 ms` |

- **Why `finalize` and not `tap`:** a cancelled request never emits and never errors, so only `finalize` sees it. Measured: the cancel line was written at 300 ms.
- **Check the event type.** `next(req)` emits `HttpEvent`s, not just the response. With progress turned on there are several per request, so `instanceof HttpResponse` picks the final one.
- **Errors pass through.** `tap({ error })` only looks; it does not catch, so the caller still gets the error.
- In production, send the lines to a monitoring service instead of the console, and **never log tokens, passwords or personal data** from headers or bodies.

## Say it like this

"A logging interceptor writes one line per request: method, URL, status and duration. It doesn't change the request. I watch the response with tap to remember the status, and write the line in finalize, because finalize also runs on errors and cancels. In my demo a 404 was logged as an error, and a request I cancelled at 300 milliseconds was logged as cancelled, which tap alone would never see. In production I'd send it to monitoring, without tokens or personal data."
