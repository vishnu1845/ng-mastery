## Definition

**`mergeMap`** subscribes to **all inner observables in parallel** and merges their outputs. No cancellation, no waiting. Best when **order doesn't matter** and you want **max concurrency**. Old code may call it **`flatMap`**, a deprecated alias.

## Example

```ts
import { from, mergeMap } from 'rxjs';

// LOAD SEVERAL USERS AT ONCE: results arrive in finishing order
from([1, 2, 3]).pipe(mergeMap((id) => this.api.getUser(id)));

// UPLOAD MANY FILES, BUT AT MOST 2 AT A TIME
from(files).pipe(mergeMap((file) => this.api.upload(file), 2));
```

## Key points

- **Measured in the demo**, clicks at 0, 300, 600 and 1600 ms, every request takes 500 ms: all four requests ran and finished, overlapping. Output **r1 r2 r3 r4**, at 500, 800, 1100 and 2100 ms. Started 4, finished 4, cancelled 0.
- ⚠️ **Results come in finishing order, not request order.** Measured: users 1, 2, 3 took 900, 300 and 600 ms; `mergeMap` emitted **u2, u3, u1**. If the order matters, use `concatMap`, or keep the id in the result and sort.
- **The concurrency limit, measured:** five 400 ms uploads with `mergeMap(upload, 2)` ran two at a time (a and b, then c and d, then e) and took about 1200 ms instead of 400 ms all at once or 2000 ms one by one. `mergeMap(fn, 1)` is exactly `concatMap`.
- ⚠️ **Nothing is ever cancelled.** For search that means old results can still arrive after new ones (the race from [Why flatten?](/rxjs-flattening/why-flatten)). For a stream that never stops, a slow server means requests pile up.
- **Use it for:** independent work where every result counts: loading items by id, sending analytics, deleting several selected rows, uploads (with a limit).

## Say it like this

"mergeMap subscribes to all the inner observables in parallel and merges their results, with no cancellation and no waiting. Every request runs and every result comes through, but in finishing order, not request order: in my demo user 2 came back before user 1 because it was faster. It also takes a concurrency limit as a second argument, so I can upload many files two at a time, and with a limit of 1 it behaves like concatMap. I use it when every result matters and order doesn't, like independent loads or uploads, but never for search, because old results can arrive late."
