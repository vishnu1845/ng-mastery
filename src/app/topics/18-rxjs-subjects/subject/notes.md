## Definition

A **Subject** is both an [[observable|Observable]] and an [[observer|Observer]]: it can emit values using `.next()` and also be subscribed to. It's **multicast**, meaning all subscribers share the same execution. RxJS gives us four types, based on what a late subscriber receives.

## Example

```ts
import { Subject } from 'rxjs';

// AN EVENT BUS: a service any component can send to and listen to
@Service()
export class NotificationBus {
  private readonly events = new Subject<string>(); // private: only the bus sends
  readonly events$ = this.events.asObservable(); // public: read-only

  notify(message: string): void {
    this.events.next(message);
  }
}

// a sender
this.bus.notify('Draft saved');

// a listener
this.bus.events$.subscribe((message) => this.toast.set(message));
```

## Key points

- **Measured in the demo**: A subscribes, `next(1)`, `next(2)`, B subscribes, `next(3)`, `complete()`, C subscribes:

  | Subscriber             | Got     |
  | ---------------------- | ------- |
  | A (from the start)     | 1 2 3 ✓ |
  | B (after 2)            | 3 ✓     |
  | C (after `complete()`) | ✓ only  |

  A late subscriber gets only what comes **after** it subscribes. A value sent with nobody subscribed is simply lost.

- **The four types**, by what a late subscriber gets (full comparison in the [late subscriber lab](/rxjs-subjects/late-subscriber-lab)):

  | Type                                       | Late subscriber gets              |
  | ------------------------------------------ | --------------------------------- |
  | `Subject`                                  | Nothing, only future values       |
  | [[behavior-subject\|`BehaviorSubject`]] ⭐ | The current/latest value at once  |
  | [[replay-subject\|`ReplaySubject`]]        | The last N buffered values        |
  | [[async-subject\|`AsyncSubject`]]          | Only the final value, on complete |

- **Multicast, measured:** a cold `random$` subscribed twice ran its producer **2** times (two different numbers). Through a Subject, `random$.subscribe(subject)`, it ran **1** time and both subscribers got the same number. A Subject can be passed to `subscribe()` because it **is** an observer.
- **`asObservable()`** hides `next()`: in the demo `typeof bus.events$.next` was `'undefined'` and `events$ instanceof Subject` was `false`. Calling `events$.next()` fails the build with [TS2339](/errors/ts2339).
- ⚠️ **`complete()` vs `unsubscribe()` on a Subject:**

  | Code                                          | Result                             |
  | --------------------------------------------- | ---------------------------------- |
  | `subject.complete(); subject.next(1);`        | No error. `next(1)` is ignored     |
  | `subject.unsubscribe(); subject.next(1);`     | **throws ObjectUnsubscribedError** |
  | `subject.unsubscribe(); subject.subscribe();` | **throws ObjectUnsubscribedError** |

  To end a Subject, call `complete()`. To stop listening, unsubscribe the **[[subscription|Subscription]]**, not the Subject.

- **`subject.observed`** is `true` while anyone is subscribed. (`subject.observers` is deprecated.)
- **`Subject<void>`** for "something happened" events with no data: then `next()` takes no argument. A `Subject<string>` needs one, or the build fails with [TS2554](/errors/ts2554).
- **Real uses:** an event bus between [[component|components]] that aren't parent and child, a "refresh" trigger, or a `destroy$` for `takeUntil` in older code.

## Say it like this

"A Subject is both an Observable and an Observer: it can emit values using next and also be subscribed to. It's multicast, so all subscribers share the same execution, and a late subscriber only gets values sent after it joined. Because it's also an observer, I can pass it to a cold Observable's subscribe, and then the producer runs once for all subscribers; in my demo it ran once instead of twice. In a service I keep the Subject private and expose it with asObservable, so components can listen but only the service can call next. One detail: to end a Subject I call complete; calling unsubscribe on the Subject itself makes every later next throw ObjectUnsubscribedError."
