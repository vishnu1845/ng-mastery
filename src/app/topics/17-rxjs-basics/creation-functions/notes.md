## Definition

**Creation functions** make an [[observable|Observable]] from something we already have, so we rarely write `new Observable()` ourselves: fixed values (`of`), an array or a [[promise|Promise]] (`from`), time (`interval`, `timer`), [[dom|DOM]] events (`fromEvent`), an error (`throwError`) or nothing at all (`EMPTY`).

## Example

```ts
import { EMPTY, from, fromEvent, interval, of, throwError, timer } from 'rxjs';

of(1, 2, 3); // 1, 2, 3, complete
from([1, 2, 3]); // the same, from an array
from(fetch('/api/user')); // a Promise becomes an Observable
interval(1000); // 0, 1, 2… every second, forever
timer(3000); // 0 after 3 s, then complete
fromEvent(button, 'click'); // every click, forever
throwError(() => new Error('Not found')); // errors at once
EMPTY; // completes at once, no values
```

## Key points

- **Measured in the demo**, times from `subscribe()`:

  | Function                                   | Emitted                        | Ends               |
  | ------------------------------------------ | ------------------------------ | ------------------ |
  | `of(1, 2, 3)`                              | 1, 2, 3 at 0 ms                | complete at 0 ms   |
  | `of([1, 2, 3])`                            | **one** value: `[1,2,3]`       | complete           |
  | `from([1, 2, 3])`                          | **three** values: 1, 2, 3      | complete           |
  | `from(fetchUserName())`                    | `"Naruto"` at 400 ms           | complete at 400 ms |
  | `interval(500)`                            | 0, 1, 2… at 500, 1000, 1500 ms | **never**          |
  | `timer(1000)`                              | 0 at 1001 ms                   | complete           |
  | `timer(1000, 500)`                         | 0 at 1001 ms, then every 500   | **never**          |
  | `fromEvent(button, 'click')`               | one value per click            | **never**          |
  | `throwError(() => new Error('Not found'))` | nothing                        | error at 0 ms      |
  | `EMPTY`                                    | nothing                        | complete at 0 ms   |

- ⚠️ **`of(array)` vs `from(array)`:** `of` sends its arguments as they are, so an array arrives as one value. `from` takes the array apart.
- **`interval`, `timer(delay, period)` and `fromEvent` never complete.** Someone has to unsubscribe, or they [[memory-leak|leak]] (next lesson).
- **`of` and `from(array)` are synchronous:** all values arrive during `subscribe()`. `interval`, `timer` and `from(promise)` are asynchronous.
- **`throwError` takes a function** (`() => new Error(…)`), so the error is created per subscriber. Passing an error object directly is deprecated.
- **`EMPTY`** is handy as "do nothing", for example returning it from `catchError` (topic 22). **`NEVER`** is its opposite: it never emits and never ends.
- **In Angular we mostly receive Observables** instead of creating them: `HttpClient`, `ActivatedRoute.paramMap`, `FormControl.valueChanges` and `Router.events` all return one.

## Say it like this

**Q: What is the difference between of and from in RxJS?**

"Both create an Observable from values I already have. of emits its arguments as they are, so of an array emits the whole array as one value. from turns an array or a Promise into a stream, emitting each item separately. Both complete after the last value, unlike interval or fromEvent, which never complete."
