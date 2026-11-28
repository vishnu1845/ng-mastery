## Definition

**`take(n)`** emits only the **first `n` values** from the source and then **completes automatically**. Useful to limit emissions and auto-unsubscribe. **`skip(n)`** ignores the **first `n` values** and emits everything after that. Opposite of `take`.

## Example

```ts
import { first, skip, take, takeUntil, takeWhile } from 'rxjs';

interval(1000).pipe(take(3)); // 0, 1, 2, complete
interval(1000).pipe(skip(2), take(3)); // 2, 3, 4, complete

this.route.paramMap.pipe(first()); // just the current params, then done
prices$.pipe(takeWhile((p) => p < 100)); // until the first price ≥ 100
ticks$.pipe(takeUntil(this.stop$)); // until another Observable emits
```

## Key points

- **Measured in the demo**, `numbers$` emits 1 to 8, one every 300 ms:

  | Operator                        | Output                    |
  | ------------------------------- | ------------------------- |
  | `take(3)`                       | 1 2 3 \|                  |
  | `skip(3)`                       | 4 5 6 7 8 \|              |
  | `takeWhile((n) => n < 4)`       | 1 2 3 \|                  |
  | `takeWhile((n) => n < 4, true)` | 1 2 3 **4** \|            |
  | `skipWhile((n) => n < 4)`       | 4 5 6 7 8 \|              |
  | `takeUntil(timer(1000))`        | 1 2 3 \| (at 1000 ms)     |
  | `first((n) => n > 5)`           | 6 \|                      |
  | `last()`                        | 8 \| (waits for complete) |
  | `takeLast(2)`                   | 7 8 \| (both at the end)  |

  (\| = complete)

- **`take` stops the source**, measured: a source that would tick forever ticked **3** times under `take(3)`, and its teardown ran. That's why `take(1)` and `first()` are safe without unsubscribing.
- **`takeWhile(fn, true)`** also emits the value that failed the test (the 4), handy for "until done, including the done value".
- ⚠️ **Nothing to take**, measured on `EMPTY`:

  | Code                       | Result                                    |
  | -------------------------- | ----------------------------------------- |
  | `take(1)`                  | complete                                  |
  | `first()`                  | ✗ **EmptyError: no elements in sequence** |
  | `first(undefined, 'none')` | none, complete                            |
  | `last()`                   | ✗ EmptyError                              |

  `first()` = `take(1)` that **insists** on a value. Use `take(1)` when "nothing" is fine.

- ⚠️ **`last()` and `takeLast()` wait for complete.** On a stream that never completes they never emit.
- **`takeUntil(notifier$)`** is how older [[component|components]] stopped subscriptions: `takeUntil(this.destroy$)`. Today `takeUntilDestroyed()` does it (topic 26). Put it **last** in the pipe.

## Say it like this

"take emits only the first n values and then completes automatically, which also unsubscribes from the source, so it's a clean way to limit a stream. skip ignores the first n values and emits the rest. Then there are the condition versions: takeWhile keeps values while a test passes, skipWhile drops them until it fails, and takeUntil stops when another Observable emits. first is like take(1), but if the stream completes without a value it throws EmptyError, while take(1) just completes. And last and takeLast only emit when the source completes, so they never emit on an endless stream."
