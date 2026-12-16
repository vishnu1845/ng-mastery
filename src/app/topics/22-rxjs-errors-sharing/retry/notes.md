## Definition

**`retry(n)`** re-subscribes to the source up to `n` times if it errors. Useful for **flaky network calls**. After all retries fail, the error propagates. With `retry({ count, delay })` it **waits between tries**, and a delay function can wait longer each time (**backoff**).

## Example

```ts
import { catchError, of, retry, timer } from 'rxjs';

// 1. TRY UP TO 2 MORE TIMES, straight away
this.api.getUser().pipe(retry(2));

// 2. WAIT 500 MS BETWEEN TRIES
this.api.getUser().pipe(retry({ count: 3, delay: 500 }));

// 3. BACKOFF: wait 300, 600, 900 ms... then give up with a fallback
this.api.getUser().pipe(
  retry({ count: 3, delay: (error, retryCount) => timer(retryCount * 300) }),
  catchError(() => of(null)),
);
```

## Key points

- **Measured in the demo**, each try takes 150 ms:

  | Strategy                          | Server            | Tries | Result     |
  | --------------------------------- | ----------------- | ----- | ---------- |
  | no retry                          | fails once        | 1     | ✗ HTTP 503 |
  | `retry(2)`                        | fails twice       | **3** | ✓ Naruto   |
  | `retry(2)`                        | down              | **3** | ✗ HTTP 503 |
  | `retry({ count: 3, delay: 500 })` | fails twice       | 3     | ✓ Naruto   |
  | backoff, `timer(n * 300)`         | fails three times | 4     | ✓ Naruto   |

  `retry(2)` means **2 retries, so 3 tries** in total. When the server is down, you get the **same** error, just later.

- **Retry re-subscribes**, so with a [[cold-observable|cold]] `HttpClient` call **every retry is a new HTTP request**. You can see each one in the network tab.
- **Measured gaps**, with 100 ms requests: `delay: 500` started the tries at 0, 602 and 1203 ms. Backoff with `n * 300` started them at 0, 401, 1103 and 2105 ms: the wait grows each time (300, 600, 900 ms).
- **Why backoff?** If the server is overloaded, a burst of instant retries from every user makes it worse. Growing gaps give it room to recover.
- ⚠️ **Only retry safe requests.** Retrying a GET is fine. Retrying a POST that timed out may create the order **twice**. Retry writes only if the server ignores duplicates.
- ⚠️ `retry()` **with no count retries forever.** Always give a count.
- **Order:** `retry` first, then [[catch-error|`catchError`]], so the fallback only runs after all tries fail.

## Say it like this

**Q: How does retry work in RxJS?**

"retry(n) re-subscribes to the source up to n times when it errors, and because HTTP Observables are cold, each retry sends a new request. After the last failure the error goes on, so I add catchError after it. I use a delay or backoff, and only retry safe requests like GETs, never a POST."
