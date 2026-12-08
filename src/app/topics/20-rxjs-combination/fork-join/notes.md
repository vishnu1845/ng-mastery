## Definition

**`forkJoin`** runs multiple observables **in parallel** and waits for **all of them to complete**, then emits **one** combined array (or object) of their **last values**. Think `Promise.all`. Best for firing independent API calls together.

## Example

```ts
import { forkJoin } from 'rxjs';

// THREE CALLS AT ONCE, ONE ANSWER
forkJoin({
  user: this.api.getUser(id),
  orders: this.api.getOrders(id),
  settings: this.api.getSettings(),
}).subscribe(({ user, orders, settings }) => {
  // runs once, when the slowest call is done
});
```

## Key points

- **Measured in the demo**: `user$` answers at 400 ms, `orders$` at 900, `settings$` at 600. `forkJoin` emitted **once**, `Naruto,3,dark`, at **901 ms** (the slowest), then completed.
- **Loading a dashboard, measured:** the same three calls one by one with `concat` took **1901 ms**; all at once with `forkJoin`, **901 ms**.
- **The edge cases, measured:**

  | Code                                       | Result                                                            |
  | ------------------------------------------ | ----------------------------------------------------------------- |
  | `forkJoin({ user: user$, count: count$ })` | `{"user":"Naruto","count":3}`, then complete                      |
  | one call fails at 300 ms                   | ✗ error: HTTP 500, **no value**. The other two were **cancelled** |
  | `forkJoin([user$, EMPTY])`                 | **no value**, then complete                                       |
  | `forkJoin([])`                             | no value, then complete, at once                                  |
  | `forkJoin([user$, interval(100)])`         | **nothing**: still waiting after 1500 ms                          |

- ⚠️ **All or nothing.** One failure fails the whole thing and cancels the rest. If a partial result is fine, give each call its own `catchError(() => of(null))` (topic 22).
- ⚠️ **Every source must complete.** HTTP calls do; `interval`, [[subject|Subjects]], `valueChanges` and store selectors don't, so `forkJoin` waits forever. Add `take(1)` to them.
- ⚠️ **A source that completes without a value** makes `forkJoin` complete **without emitting**: your `next` callback never runs.
- **Only the last value** of each source is used.
- **Use the object form** (`forkJoin({ ... })`): the result has names instead of positions.

## Say it like this

"forkJoin runs several observables in parallel, waits for all of them to complete, and then emits one result with the last value of each, like Promise.all. It's the standard way to load independent API calls together: in my demo three calls took 1.9 seconds one after another and 0.9 seconds with forkJoin, which is just the slowest one. The traps: if one call fails, the whole forkJoin fails and the others are cancelled; if a source never completes, like an interval or a Subject, it waits forever; and if a source completes without a value, forkJoin completes without emitting anything. I use the object form so the result has names."
