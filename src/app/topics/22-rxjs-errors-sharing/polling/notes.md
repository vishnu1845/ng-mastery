## Definition

**Polling** means asking the server again and again on a timer, to keep data fresh (a job status, new messages, a live score). In RxJS it is **`timer(0, ms)`** for the ticks plus a **flattening [[operator|operator]]** that turns each tick into a request: **`switchMap`** or **`exhaustMap`**. Stop it with `takeUntilDestroyed()`, or it keeps polling after the [[component|component]] is gone.

## Example

```ts
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { catchError, exhaustMap, of, timer } from 'rxjs';

export class JobStatus {
  private readonly api = inject(JobService);

  // POLL EVERY 5 SECONDS, starting now
  readonly status = toSignal(
    timer(0, 5000).pipe(
      exhaustMap(() => this.api.getStatus().pipe(catchError(() => of(null)))), // skip ticks while busy
    ),
  ); // toSignal stops it on destroy

  // OR, WHEN SUBSCRIBING YOURSELF
  constructor() {
    timer(0, 5000)
      .pipe(
        exhaustMap(() => this.api.getStatus()),
        takeUntilDestroyed(),
      )
      .subscribe((status) => this.save(status));
  }
}
```

## Key points

- **`timer(0, 1000)`** ticks **at once**, then every second. `interval(1000)` waits a full second before the first tick, so the screen starts empty.
- **Measured in the demo.** Polling every second for 3.9 seconds (4 ticks):

  | Server         | Operator     | Started | Finished | Cancelled |
  | -------------- | ------------ | ------- | -------- | --------- |
  | fast (300 ms)  | `switchMap`  | 4       | **4**    | 0         |
  | slow (1500 ms) | `switchMap`  | 4       | **0**    | 4         |
  | slow (1500 ms) | `exhaustMap` | **2**   | **2**    | 0         |

  With a fast server, both work the same. With a **slow** server, [[switch-map|`switchMap`]] cancels every request when the next tick comes, so **no answer ever arrives** and the screen never updates. `exhaustMap` ignores ticks while a request is still running, so every request it starts finishes.

- **So for polling, prefer `exhaustMap`.** It never stacks requests on a slow server and never cancels a nearly finished one.
- ⚠️ **Catch errors inside**, on the request: one failed poll must not end the whole polling stream (lesson [[catch-error|catchError]]).
- ⚠️ **Always stop it.** A `timer` never completes. `toSignal()`, the [[async-pipe|`async` pipe]] or `takeUntilDestroyed()` stop it with the component; otherwise it is a [[memory-leak|memory leak]] (previous lesson). To stop when the job is done, add `takeWhile((status) => status !== 'done', true)`.
- **When polling is the wrong tool:** for real-time data at scale, the server can push instead (WebSocket or Server-Sent Events). Polling is simpler and is fine for a few clients or slow-changing data.

## Say it like this

"Polling means asking the server again and again on a timer to keep data fresh. In RxJS I use timer(0, interval), which ticks immediately and then repeatedly, and a flattening operator to turn each tick into a request. In my demo I polled every second: with a fast server, switchMap and exhaustMap behaved the same. With a slow server that took 1.5 seconds, switchMap cancelled every request when the next tick came, so four requests started and none finished. exhaustMap skipped the ticks while a request was running, so two started and both finished. That's why I prefer exhaustMap for polling. I catch errors inside, so one failed poll doesn't kill it, and I stop it with toSignal or takeUntilDestroyed."
