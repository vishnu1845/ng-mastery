## Definition

**`catchError`** catches an error in the stream and **replaces it with a new [[observable|Observable]]**: a fallback value with `of(...)`, nothing with `EMPTY`, or a better error with **`throwError(() => ...)`**. Without it, the error goes to the subscriber's `error` callback, and nothing after it runs.

## Example

```ts
import { catchError, EMPTY, of, switchMap, throwError } from 'rxjs';

// 1. A FALLBACK VALUE: the screen shows an empty list instead of breaking
this.api.getUsers().pipe(catchError(() => of([])));

// 2. NOTHING: just complete quietly
this.api.getUsers().pipe(catchError(() => EMPTY));

// 3. RETHROW: log it, then send a clearer error to the subscriber
this.api.getUsers().pipe(
  catchError((error) => {
    console.error(error);
    return throwError(() => new Error('Could not load users'));
  }),
);

// 4. IN A LONG-LIVED STREAM: catch INSIDE the switchMap
this.search.valueChanges.pipe(
  switchMap((term) => this.api.search(term).pipe(catchError(() => of([])))),
);
```

## Key points

- **Measured in the demo.** `data$` sends 1, 2, then fails:

  | Operator                                                | Output             |
  | ------------------------------------------------------- | ------------------ |
  | none                                                    | `1 2 ✗`            |
  | `catchError(() => of('fallback'))`                      | `1 2 fallback \|`  |
  | `catchError(() => EMPTY)`                               | `1 2 \|`           |
  | `catchError((e) => throwError(() => new Error('...')))` | `1 2 ✗` (new text) |

  In every case the **source is finished** after the error. `catchError` does not resume it; it only decides what comes **instead** of the error.

- **Where you put it matters.** Searching "ang", then "xyz" (fails), then "forms":

  | `catchError` placed               | Results                                                   |
  | --------------------------------- | --------------------------------------------------------- |
  | ❌ outside, after the `switchMap` | ang ✓, fallback, then **the stream completed**: forms ✗   |
  | ✅ inside, on the inner request   | ang ✓, fallback for xyz, **forms ✓**: the search survives |

  Outside, the fallback replaces the **whole** search stream, so it completes and the box stops working. Inside, only the one failed request is replaced.

- **`throwError` takes a function:** `throwError(() => new Error('...'))`. Passing the error directly, `throwError(error)`, is deprecated in RxJS 7 and will be removed in v8.
- **`HttpClient` errors** arrive as an `HttpErrorResponse`, with `status` (404, 500, or 0 for a network error) and `error` (the body). An interceptor (topic 24) can handle errors for every request in one place.
- To try the request again before giving up, put [[retry|`retry`]] **before** `catchError` (next lesson).

## Say it like this

"catchError catches an error in the stream and replaces it with a new Observable: a fallback value with of, nothing with EMPTY, or a better error with throwError. It doesn't resume the source; the source is finished either way. The important thing is where I put it. In my demo, a catchError after the switchMap gave a fallback for the failed search, but then the whole search stream completed and the next search never ran. Putting it inside the switchMap, on the inner request, replaced only the failed request, and the next search worked. So for long-lived streams like a search box, I always catch inside."
