## Definition

The combination [[operator|operators]] differ in **two questions**: **when** does the result emit (every value, only when all are ready, only at the end, or only when one source says so), and **what** does it emit (single values, pairs of the latest, pairs by position, or last values).

## Example

The demo plays the same steps on two [[subject|Subjects]], through all seven at once:

```ts
a$.next('a1');
b$.next('b1');
a$.next('a2');
a$.next('a3');
b$.next('b2');
a$.complete();
b$.next('b3');
b$.complete();
```

## Key points

- **Measured in the demo** (one step per action):

  | Operator                      | Output                                            |
  | ----------------------------- | ------------------------------------------------- |
  | `merge(a$, b$)`               | a1 b1 a2 a3 b2 b3 \|                              |
  | `concat(a$, b$)`              | a1 a2 a3 **b3** \| (missed b1, b2)                |
  | `combineLatest([a$, b$])`     | a1,b1 a2,b1 a3,b1 a3,b2 a3,b3 \|                  |
  | `zip([a$, b$])`               | a1,b1 a2,b2 a3,b3 \|                              |
  | `a$.pipe(withLatestFrom(b$))` | a2,b1 a3,b1 \| (a1 dropped: no b yet)             |
  | `forkJoin([a$, b$])`          | a3,b3 \| (only at the very end)                   |
  | `race([a$, b$])`              | a1 a2 a3 \| (a$ emitted first, so b$ was dropped) |

- **The big three, side by side:**

  |                 | `forkJoin`                 | `combineLatest`                         | `zip`                       |
  | --------------- | -------------------------- | --------------------------------------- | --------------------------- |
  | Emits           | **once**, at the end       | on **every** value (after all have one) | once **per position**       |
  | Uses            | the **last** value of each | the **latest** value of each            | the **n-th** value of each  |
  | Needs complete? | ✅ every source            | ❌                                      | ❌ (ends with the shortest) |
  | Like            | `Promise.all`              | a live spreadsheet formula              | a zipper                    |
  | Typical use     | parallel HTTP calls        | filters, form + data                    | pairing, spacing out        |

- **Choosing one:**

  | I need…                                            | Use              |
  | -------------------------------------------------- | ---------------- |
  | several triggers for the same thing                | `merge`          |
  | one after another, in order                        | `concat`         |
  | several requests, one result when all are done     | `forkJoin`       |
  | a live result from several changing values         | `combineLatest`  |
  | an action plus the current value of something else | `withLatestFrom` |
  | the 1st with the 1st, the 2nd with the 2nd         | `zip`            |
  | whichever answers first                            | `race`           |

- When each **value** should start its own request (search, save, load by id), that's not combination but **flattening**: `switchMap` and friends, topic 21.

## Say it like this

"The combination operators answer two questions: when to emit, and what to emit. merge passes every value through as it comes, concat does the same but one source after another. forkJoin emits once at the end, with the last value of each, so it suits parallel HTTP calls. combineLatest emits on every change with the latest of each, so it suits live filters. zip pairs values by position. withLatestFrom only emits when its source does, reading the latest of the other. And race just follows whichever emits first. The interview favourite is forkJoin versus combineLatest versus zip: once at the end, on every change, or once per position."
