## Definition

**`subscribe()`** starts an [[observable|Observable]] and connects an [[observer|observer]] to it. It returns a **[[subscription|Subscription]]**, and **`unsubscribe()`** on it stops the stream and runs its teardown. An Observable that never completes keeps running until someone unsubscribes, even after the [[component|component]] that subscribed is destroyed: a **[[memory-leak|memory leak]]**.

## Example

```ts
// 1. AN OBSERVER OBJECT: any of the three callbacks
price$.subscribe({
  next: (price) => this.price.set(price),
  error: (error) => console.error(error),
  complete: () => console.log('done'),
});

// 2. JUST NEXT: a single function
price$.subscribe((price) => this.price.set(price));

// 3. 🕰 POSITIONAL CALLBACKS: deprecated in RxJS 7, marked for removal in v8
price$.subscribe(
  (price) => this.price.set(price),
  (error) => console.error(error),
);

// UNSUBSCRIBE WHEN THE COMPONENT IS DESTROYED
export class PriceWidget {
  protected readonly price = signal<number | null>(null);

  constructor() {
    const subscription = priceFeed$.subscribe((price) => this.price.set(price));
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}
```

## Key points

- **Measured in the demo**: show the widget, hide it, twice. The feed ticks every 500 ms and never completes:

  | Widget                  | Feeds still running after it's hidden |
  | ----------------------- | ------------------------------------- |
  | never unsubscribes      | **2**, and still ticking: a leak      |
  | unsubscribes on destroy | **0**                                 |

  Each time the leaky widget was shown, one more feed started, and none of them stopped.

- **Why it leaks:** the interval holds the callback, the callback holds the component. A destroyed component can't be garbage-collected and keeps doing work, and every visit to the page adds one more.
- **Which ones need it:** Observables that never complete: `interval`, `fromEvent`, `Subject`s, a store's state, `valueChanges`, router events. **`HttpClient`** completes after the response, so it cleans up by itself, but unsubscribing early still cancels a request that's no longer needed.
- **Where to unsubscribe:** `inject(DestroyRef).onDestroy()` (lesson [[destroy-ref|DestroyRef]]) or the old `ngOnDestroy()`. Better still, don't subscribe by hand: the [[async-pipe|`async` pipe]] and `toSignal()` unsubscribe for you, and `takeUntilDestroyed()` stops a stream when the component is destroyed (topics 22 and 26).
- **One Subscription for many:** `subscriptions.add(other)` groups them, and one `unsubscribe()` stops them all. `subscription.closed` is `true` once it has stopped.
- ⚠️ **Unsubscribe is not "complete":** the observer's `complete` callback does **not** run on `unsubscribe()`. Only the teardown runs.

## Say it like this

"subscribe starts the Observable and returns a Subscription. I pass it an observer object, or just a next function; the old style with three separate callbacks is deprecated. When the Observable never completes, like an interval, a Subject or valueChanges, I have to unsubscribe, otherwise it keeps running after the component is destroyed, which is a memory leak. In my demo, a widget that never unsubscribed left two feeds ticking after it was hidden twice, and the fixed version left zero. In modern Angular I mostly avoid manual subscriptions: the async pipe or toSignal handle it, and when I do subscribe, I use takeUntilDestroyed or unsubscribe in DestroyRef.onDestroy. HttpClient completes on its own, but unsubscribing early cancels the request."
