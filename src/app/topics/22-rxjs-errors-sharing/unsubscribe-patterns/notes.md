## Definition

A **[[memory-leak|memory leak]]** happens when a [[component|component]] is destroyed but a [[subscription|subscription]] it started keeps running. The [[observable|Observable]] never completes, so it keeps doing work and keeps the component's objects in memory. To prevent it, **end every long-lived subscription when the component is destroyed**: let Angular do it with the **[[async-pipe|`async` pipe]]** or **`toSignal()`**, or stop it yourself with **`takeUntilDestroyed()`**, `takeUntil` or `unsubscribe()`.

## Example

```ts
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';

export class PriceWidget {
  private readonly api = inject(PriceService);

  // 1. TOSIGNAL: Angular subscribes and unsubscribes (best for showing data)
  readonly price = toSignal(this.api.livePrice$, { initialValue: 0 });

  // 2. THE ASYNC PIPE: in the template, {{ price$ | async }}
  readonly price$ = this.api.livePrice$;

  constructor() {
    // 3. TAKEUNTILDESTROYED: when you must subscribe yourself (put it last)
    this.api.livePrice$.pipe(takeUntilDestroyed()).subscribe((price) => console.log(price));
  }
}
```

## Key points

- **Measured in the demo.** A live price widget (a never-ending feed) is shown, then hidden. Feeds still running after it is gone:

  | Pattern                                              | Feeds still running |
  | ---------------------------------------------------- | ------------------- |
  | ❌ nothing                                           | **1** (a leak)      |
  | manual, `unsubscribe()` in `DestroyRef.onDestroy`    | 0                   |
  | `takeUntil(this.destroy$)`, **last**                 | 0                   |
  | ❌ `takeUntil(this.destroy$)` **before** `switchMap` | **1** (a leak)      |
  | `takeUntilDestroyed()`                               | 0                   |
  | `async` pipe                                         | 0                   |
  | `toSignal()`                                         | 0                   |

  Show and hide the leaking widget again and the count keeps growing: one more running feed each time.

- ⚠️ **`takeUntil` must be last.** Before a [[switch-map|`switchMap`]], it only stops the **outer** stream; the inner feed that `switchMap` started keeps going. The same is true of `takeUntilDestroyed()`.
- **Which streams leak?** Ones that **don't complete**: `interval`, `fromEvent`, a [[subject|Subject]] or [[behavior-subject|BehaviorSubject]] in a [[service|service]], form `valueChanges`, router events, a WebSocket. An `HttpClient` call completes after one response, so it cleans itself up (unsubscribing early just cancels it).
- **`takeUntilDestroyed()` needs an [[injection-context|injection context]]:** a field or the constructor. In `ngOnInit`, pass the [[destroy-ref|`DestroyRef`]]: `takeUntilDestroyed(this.destroyRef)`. It is the modern version of the `destroy$` [[subject|Subject]] pattern.
- **Prefer not subscribing at all.** `toSignal()` and the [[async-pipe|`async` pipe]] subscribe and unsubscribe for you. Subscribe by hand only for side effects (saving, logging, navigating), and then use `takeUntilDestroyed()`.
- **Services:** a root service lives as long as the app, so its subscriptions don't leak in the same way. A component-level service is destroyed with its component and can use `takeUntilDestroyed()` too.

## Say it like this

"A memory leak happens when a component is destroyed but a subscription it started keeps running, because the Observable never completes. To prevent it, I end every long-lived subscription when the component is destroyed. My first choice is not to subscribe by hand: toSignal or the async pipe subscribe and unsubscribe for me. When I do subscribe, I add takeUntilDestroyed, last in the pipe. In my demo, I wrote the same live price widget seven ways and hid it: with no cleanup one feed kept running, and with takeUntil placed before the switchMap it also leaked, because it only stopped the outer stream. Every other pattern left zero. HTTP calls complete on their own, so the real risks are intervals, events, Subjects and valueChanges."
