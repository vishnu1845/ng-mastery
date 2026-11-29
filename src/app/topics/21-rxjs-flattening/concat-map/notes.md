## Definition

**`concatMap`** runs inner observables **one at a time, in order**. It waits for the current inner observable to **complete** before starting the next; new values wait in a **queue**. Use when **order matters**.

## Example

```ts
import { concatMap } from 'rxjs';

// SAVE EVERY CHANGE, IN ORDER: version 2 is never saved before version 1
this.saveClicks$.pipe(concatMap((version) => this.api.save(version)));

// STEPS THAT MUST NOT OVERLAP: one animation, then the next
this.messages$.pipe(concatMap((message) => this.showToast(message)));
```

## Key points

- **Measured in the demo**, clicks at 0, 300, 600 and 1600 ms, every request takes 500 ms:

  | Request | Clicked at | Started at        | Finished at |
  | ------- | ---------- | ----------------- | ----------- |
  | 1       | 0          | 0                 | 500         |
  | 2       | 300        | **500** (waited)  | 1000        |
  | 3       | 600        | **1000** (waited) | 1500        |
  | 4       | 1600       | 1600              | 2100        |

  Output **r1 r2 r3 r4**, never overlapping, never out of order.

- **The save queue, measured:** four quick clicks on Save → right after, **3** were waiting in the queue and none was saved; 2.6 s later all four were saved, **in order: 1, 2, 3, 4**.
- ⚠️ **A slow or never-completing inner blocks everything behind it.** The queue only moves when the current one completes. Never `concatMap` into a stream that doesn't complete (`interval`, a [[subject|Subject]]).
- ⚠️ **The queue can grow.** If values come faster than requests finish, they keep piling up. For a "save" button, `exhaustMap` (ignore while busy) may be what you want instead.
- **Same as `mergeMap(fn, 1)`.**
- **Use it for:** writes that depend on each other (save, then update), ordered steps, a chat where messages must stay in order.

## Say it like this

"concatMap runs the inner observables one at a time, in order: it waits for the current one to complete before starting the next, and new values wait in a queue. In my demo, the second and third requests waited until the one before had finished, and the results came out exactly in click order. I use it when order matters, like saving changes: four quick saves were sent one after another and saved in order 1, 2, 3, 4. Two things to watch: an inner observable that never completes blocks the queue forever, and if values arrive faster than requests finish, the queue keeps growing."
