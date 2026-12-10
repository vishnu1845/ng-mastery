## Definition

Before [[signal|signals]], Angular stores were built on a **[[behavior-subject|BehaviorSubject]]**: a [[subject|Subject]] that always holds a **current value** and gives it to every new subscriber at once. The [[service|service]] keeps the subject private, exposes it with **`asObservable()`**, and builds slices with **`map` + `distinctUntilChanged`**. Components read them with the `async` [[pipe|pipe]], or bridge them to signals with [[to-signal|`toSignal()`]]. You still meet this pattern in many existing apps.

## Example

```ts
@Service()
export class RxCartStore {
  private readonly state = new BehaviorSubject<CartState>({ lines: [], coupon: null });

  readonly state$ = this.state.asObservable(); // no next() for components
  readonly count$ = this.state.pipe(
    map((state) => countOf(state.lines)),
    distinctUntilChanged(), // emit only real changes
  );

  add(product: Product): void {
    this.state.next({ ...this.state.value, lines: addTo(this.state.value.lines, product) });
  }
}
```

## Key points

- **Measured in the demo:**

  | What                                                                     | Result                                                  |
  | ------------------------------------------------------------------------ | ------------------------------------------------------- |
  | `add` twice, **then** subscribe to `count$`                              | it gets [2] at once, without waiting                    |
  | `state$ = state.asObservable()`: can a component call `next()`?          | `'next' in state$`: false · `instanceof Subject`: false |
  | `add`, `applyCoupon('SAVE10')`, `applyCoupon('SAVE20')`                  | `state$` emitted 4 times · `count$` only 2: [0, 1]      |
  | `subscribe()` with no unsubscribe vs `takeUntilDestroyed()`, then 3 adds | after destroy: **3 values** vs 0                        |
  | `toSignal(cart.count$, { requireSync: true })`, then `add(Mouse)`        | before: 0 · after: 1                                    |

- **Why BehaviorSubject and not Subject:** a store must answer "what is the value now?". A plain Subject gives nothing to a late subscriber; a BehaviorSubject gives the current value at once (measured).
- **`distinctUntilChanged()`** stops a slice from emitting when an unrelated part of the state changed (measured: a coupon change didn't re-emit the count).
- **[[subscription|Subscriptions]] leak** when a [[component|component]] subscribes by hand and never unsubscribes: it kept receiving values after destroy (measured). Use the `async` pipe, `takeUntilDestroyed()`, or `toSignal()`.
- **`.value`** gives a snapshot for writing new state. Don't let components read it: they would miss later changes.
- **Signals vs this pattern:** a signal also has a current value and needs no subscription, so new code usually uses a signal store. Keep RxJS for streams over time ([[debouncing|debounce]], cancel, retry), and bridge with `toSignal()` / [[to-observable|`toObservable()`]].

## Say it like this

"Before signals, I built stores on a private BehaviorSubject, because it always holds a current value and gives it to late subscribers. I exposed it with asObservable, so components couldn't call next, and made slices with map and distinctUntilChanged. Components used the async pipe or toSignal. In my demo, a late subscriber got 2 immediately, the count stream emitted twice while the state emitted four times, and a component without unsubscribe still got three values after it was destroyed, which is a memory leak."
