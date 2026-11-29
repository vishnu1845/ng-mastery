## Definition

The four flattening [[operator|operators]] all turn each value into an inner [[observable|Observable]] and subscribe to it for you. They differ in **one thing**: what happens when a **new value arrives while an inner Observable is still running**. **switch** = cancel the old, **merge** = run both, **concat** = queue the new, **exhaust** = ignore the new.

## Example

```ts
clicks$.pipe(switchMap((n) => request(n))); // latest only
clicks$.pipe(mergeMap((n) => request(n))); // all, at once
clicks$.pipe(concatMap((n) => request(n))); // all, one by one
clicks$.pipe(exhaustMap((n) => request(n))); // the first, until it's done
```

## Key points

- **Measured in the demo**, clicks at 0, 300, 600 and 1600 ms, every request 500 ms:

  | Operator     | Output              | Started | Finished | Cancelled | Ignored clicks |
  | ------------ | ------------------- | ------- | -------- | --------- | -------------- |
  | `switchMap`  | r3 r4               | 4       | 2        | **2**     | 0              |
  | `mergeMap`   | r1 r2 r3 r4         | 4       | 4        | 0         | 0              |
  | `concatMap`  | r1 r2 r3 r4 (later) | 4       | 4        | 0         | 0              |
  | `exhaustMap` | r1 r3 r4            | **3**   | 3        | 0         | **1**          |

  `mergeMap` and `concatMap` give the same values here, but at different times: r2 at 800 ms vs 1000 ms, r3 at 1100 vs 1500. The timelines show requests overlapping vs waiting.

- **The cheat sheet:**

  | Operator     | Behaviour              | Best use case                           |
  | ------------ | ---------------------- | --------------------------------------- |
  | `mergeMap`   | Parallel, no cancel    | Independent calls, order doesn't matter |
  | `concatMap`  | Sequential, queues     | Order matters, dependent writes         |
  | `switchMap`  | Cancels previous       | Search, autocomplete, route params      |
  | `exhaustMap` | Ignores new while busy | Login, prevent double submit            |

- **How to choose**, in one question: _"If the user does it again before the first one finishes, what should happen?"_
  - forget the first, I want the new one → `switchMap`
  - do both, whenever → `mergeMap`
  - do both, but in order → `concatMap`
  - ignore the second → `exhaustMap`
- ⚠️ **Reads vs writes:** `switchMap` is the safe default for **reads**. For **writes**, cancelling is dangerous (the server may have done it), so use `concatMap` or `exhaustMap`.
- **All four** complete only when the outer completes **and** the last inner completes, and an error in any inner errors the whole stream (topic 22 handles that).

## Say it like this

"All four flattening operators map each value to an inner observable and subscribe to it; the only difference is what happens when a new value comes while one is still running. switchMap cancels the old one, mergeMap runs both, concatMap queues the new one, and exhaustMap ignores it. In my side-by-side demo with the same four clicks, switchMap finished two requests and cancelled two, mergeMap and concatMap finished all four but concatMap waited between them, and exhaustMap only ever started three. I pick by asking what should happen if the user does it again before the first finishes: switchMap for search and route params, concatMap for ordered saves, exhaustMap for pay or login, and mergeMap for independent parallel work."
