## Definition

**[[polling]]** asks the server again and again on a timer until something changes: an order is ready, a payment is confirmed, an item is back in stock. In RxJS: `timer(0, every)` fires on a schedule, **[[exhaust-map|`exhaustMap`]]** sends a check and **ignores the timer** while one is still running, [[retry|`retry`]] survives a short network blip, **`takeWhile(…, true)`** stops at the answer you waited for (and keeps it), and **`takeUntilDestroyed()`** stops when the user leaves the page. Skip checks while the tab is hidden.

## Example

```ts
start() {
  this.polling = timer(0, this.every())
    .pipe(
      filter(() => document.visibilityState === 'visible'), // no checks from a hidden tab
      // A check still running? Skip this tick instead of piling up requests
      exhaustMap(() =>
        this.http.get<Product>(`api/products/${this.productId}`).pipe(retry({ count: 2, delay: 500 })),
      ),
      tap((product) => this.product.set(product)),
      takeWhile((product) => product.stock === 0, true), // the answer with stock is the last
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.watching.set(false)),
    )
    .subscribe({ error: () => this.watching.set(false) });
}
```

## Key points

- **Measured in the demo** (a fresh mock server per case):

  | Measured                                             | Result                                   |
  | ---------------------------------------------------- | ---------------------------------------- |
  | Watch every 200 ms for 900 ms (stock stays 0)        | 5 checks · 5 requests · still watching   |
  | Another user restocks after 500 ms                   | 4 checks · last stock seen: 5 · stopped  |
  | The component is destroyed after 500 ms              | 3 requests before · **0** after          |
  | Server takes 450 ms, timer every 200 ms, `switchMap` | 6 requests · **0 answers** · 6 cancelled |
  | The same with `exhaustMap`                           | 2 requests · 2 answers · 0 cancelled     |
  | One check fails (503), no `retry` or `catchError`    | 1 request · the polling died             |
  | The same with `retry({ count: 2, delay: 50 })`       | 6 requests · 5 answers · still polling   |

- **`switchMap` is the wrong choice when the server is slower than the timer:** every timer value cancels the check in flight, so **no answer ever arrives**. `exhaustMap` ignores timer values while a check runs. `concatMap` would queue them and fall further and further behind.
- **`takeWhile(condition, true)`**: the `true` ("inclusive") also emits the value that broke the condition, so the screen shows the final stock of 5. Without it, the last answer is dropped.
- **Errors end the stream.** One 503 stopped all polling for good. Put `retry` (or `catchError`) on the **inner** request, so a failed check doesn't kill the timer.
- **Always stop:** `takeUntilDestroyed()` (or [[destroy-ref|`DestroyRef`]]) when the page closes, `takeWhile` when the goal is reached, and a Stop button. A forgotten poll is a [[memory-leak]] that also costs server money.
- **Be kind to the server:** skip hidden tabs (`visibilityState`), poll slower after a while (backoff), and stop after a maximum time.
- **Polling vs push:** polling is simple and works through any proxy, but answers come late by up to one interval. When updates must be instant or many users watch the same data, use a [[websocket]] or Server-Sent Events (see the WebSocket lesson).
- Signals version: an [[http-resource|`httpResource`]] plus `setInterval(() => res.reload())` works, but you must handle overlap and stopping yourself; RxJS [[operator|operators]] already do both.

## Say it like this

"I poll with timer zero and an interval, then exhaustMap sends a check and ignores the timer while one is still running. retry on the inner request survives a blip, takeWhile with inclusive true stops at the answer I wanted and keeps it, and takeUntilDestroyed stops when the user leaves. In the demo, a 450 millisecond server polled every 200 milliseconds got zero answers with switchMap because each new check cancelled the last one, while exhaustMap got two, and one 503 without retry killed the polling."
