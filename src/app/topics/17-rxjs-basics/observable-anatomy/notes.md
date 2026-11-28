## Definition

**RxJS** is a [[library|library]] for working with values that arrive over time: HTTP responses, clicks, timers, route changes. Its core type is the **[[observable|Observable]]**.

An **Observable** is a **lazy** stream of data that can emit **multiple values over time**, either **synchronously or asynchronously**. An **[[observer|observer]]** is just an object with 3 optional methods, `next`, `error` and `complete`, and a **[[subscription|Subscription]]** is what `subscribe()` returns: the handle we use to stop listening.

## Example

```ts
const order$ = new Observable<string>((subscriber) => {
  // THE PRODUCER: runs once per subscribe()
  subscriber.next('Placed'); // sync
  const packed = setTimeout(() => subscriber.next('Packed'), 600);
  const shipped = setTimeout(() => {
    subscriber.next('Shipped');
    subscriber.complete(); // the end: no more values
  }, 1200);

  // TEARDOWN: runs on complete, on error, or on unsubscribe()
  return () => {
    clearTimeout(packed);
    clearTimeout(shipped);
  };
});

// THE OBSERVER
const subscription = order$.subscribe({
  next: (status) => console.log(status),
  error: (error) => console.error(error),
  complete: () => console.log('done'),
});

subscription.unsubscribe(); // stop early
```

## Key points

- **The three callbacks:**

  | Callback   | When it fires                        | How many times      |
  | ---------- | ------------------------------------ | ------------------- |
  | `next`     | A new value is emitted               | 0 → many            |
  | `error`    | Something failed                     | 0 or 1 (terminates) |
  | `complete` | The Observable finished successfully | 0 or 1 (terminates) |

- **Measured in the demo**, times from the moment of `subscribe()`:

  | What happened             | Log                                                                            |
  | ------------------------- | ------------------------------------------------------------------------------ |
  | `new Observable(…)`       | `order$ created`, the producer did **not** run                                 |
  | `subscribe()`             | before subscribe → producer starts → `next("Placed")` → after subscribe        |
  | 600 ms                    | `next("Packed")`                                                               |
  | 1201 ms                   | `next("Shipped")` → `complete` → teardown → the late `next("Late")` is ignored |
  | the delivery fails        | `error: Delivery failed` → teardown, **no `complete`**                         |
  | `unsubscribe()` at 316 ms | teardown, nothing else arrives                                                 |

- ⚠️ **After `error` or `complete`, the stream is over.** A `next()` called later is ignored, and `error` and `complete` never both happen.
- **Lazy:** creating an Observable runs nothing. The function inside runs on `subscribe()`, once per subscriber.
- **Sync or async:** `"Placed"` arrived _during_ `subscribe()`, before the next line ran. `"Packed"` arrived later. One Observable can do both.
- **The teardown** is where an Observable cleans up: clear timers, remove listeners, abort requests. Angular's own HttpClient fetch backend is written exactly like this: its teardown calls `AbortController.abort()`, so unsubscribing cancels the request.
- ⚠️ **No `error` callback?** RxJS doesn't throw inside `subscribe()`, so a `try/catch` around it catches nothing. It rethrows the error later from a `setTimeout`, as an uncaught error (checked in RxJS 7.8 source and a test run).
- **The `$` suffix** (`order$`, `user$`) is just a naming habit that says "this is an Observable", so `user$` (the stream) and `user` (a value from it) can live side by side. RxJS doesn't need it, but most Angular code uses it.

## Say it like this

"An Observable is a lazy stream of data that can emit multiple values over time, either synchronously or asynchronously. Inside it there's a producer function, and it only runs when someone subscribes, once for each subscriber. The observer is the object with three callbacks: next for every value, error if it fails, and complete when it finishes. After error or complete the stream is over, so any later next is ignored. subscribe returns a Subscription, and calling unsubscribe on it stops the stream early and runs the teardown function, which is where the Observable clears its timers or cancels its request. That's exactly how HttpClient cancels a request when we unsubscribe."
