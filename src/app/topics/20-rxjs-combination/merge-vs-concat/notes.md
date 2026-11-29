## Definition

**`merge`** runs multiple observables **at the same time (in parallel)** and emits values from all of them as they arrive. Order is not guaranteed: whoever emits first wins. Good for combining independent streams.

**`concat`** runs observables **one after another, in order (sequentially)**. It waits for the first to **complete** before subscribing to the next. Order is guaranteed.

## Example

```ts
import { concat, interval, merge } from 'rxjs';

// MERGE: several triggers, one reaction
merge(this.refreshClicks$, interval(30_000)).pipe(
  switchMap(() => this.api.loadInbox()), // topic 21
);

// CONCAT: save first, then reload, never the other way round
concat(this.api.save(draft), this.api.reload()).subscribe();
```

## Key points

- **Measured in the demo**, `a$` emits every 300 ms (a1 to a3), `b$` every 500 ms (b1 to b3):

  | Operator           | Output                                      |
  | ------------------ | ------------------------------------------- |
  | `merge(a$, b$)`    | a1 b1 a2 a3 b2 b3: by time                  |
  | `concat(a$, b$)`   | a1 a2 a3, **then** b1 b2 b3 (b1 at 1402 ms) |
  | `merge(a$, b$, 1)` | the same as `concat`: one source at a time  |

- **`concat` subscribes late**, measured: `b$` was subscribed at **901 ms**, right after `a$` completed. Before that, `b$` doesn't run at all, so a request inside it isn't sent yet.
- ⚠️ **If the first never completes, the next never starts.** `concat(interval(100), b$)`: after 1000 ms, `b$` subscribed: **false**.
- ⚠️ **A late subscription misses hot values.** In [the side-by-side lab](/rxjs-combination/compared), `concat(a$, b$)` on two [[subject|Subjects]] only got **b3**: b1 and b2 were sent while it was still listening to `a$`.
- **One error ends it all.** `merge(ticker$, fails$)` gave tick, tick, error(boom), and `ticker$` was stopped. The same goes for `concat`.
- **`merge` completes when all sources complete**; `concat` when the last one does.
- **The third argument of `merge`** limits how many run at once: `merge(a$, b$, c$, 2)`.

## Say it like this

"merge runs multiple observables at the same time and emits values from all of them as they arrive, so the order depends on timing. concat runs them one after another: it waits for the first one to complete before it even subscribes to the next, so the order is guaranteed. In my demo the second source was subscribed at 900 milliseconds, exactly when the first completed. Two consequences: if the first never completes, the second never starts, and if the second is hot, like a Subject, concat misses whatever it sent in the meantime. I use merge for several triggers of the same action, and concat when the order matters, like save, then reload."
