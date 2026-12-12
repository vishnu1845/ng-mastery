## Definition

A **[[memory-leak|memory leak]]** in an Angular app is work that outlives its [[component|component]]. Destroying a component removes it from the screen, but anything it started that Angular doesn't own keeps running: an RxJS subscription, a `setInterval`, a listener on `window` or `document`, a callback stored in a root [[service|service]]. Each one keeps the destroyed component in memory and keeps doing work. Open and close a dialog 100 times and you have 100 copies still running.

## Example

```ts
@Component({ selector: 'app-live-prices', template: '…' })
export class LivePrices {
  constructor() {
    // LEAK: keeps running after the component is destroyed
    interval(1000).subscribe(() => this.refresh());

    // FIXED: stops when the component is destroyed
    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.refresh());
  }
}
```

## Key points

- **Measured in the demo** (each widget opened and closed 5 times, then asked to work):

  | Started in the constructor             | Never stopped       | Fixed                                              |
  | -------------------------------------- | ------------------- | -------------------------------------------------- |
  | `interval(50).subscribe(…)`            | **5 still working** | `takeUntilDestroyed()`: **0**                      |
  | `setInterval(…, 50)`                   | **5 still working** | `clearInterval` in `DestroyRef.onDestroy()`: **0** |
  | `window.addEventListener('resize', …)` | **5 still working** | `host: { '(window:resize)': … }`: **0**            |
  | A root service keeps a callback        | **5 still working** | removed in `DestroyRef.onDestroy()`: **0**         |
  | `toSignal(interval(50))`               |                     | **0**, with no cleanup code at all                 |

- **What Angular cleans up for you:** [[template|template]] event bindings, `host` listeners, [[output|`output()`]] subscriptions, the `async` [[pipe|pipe]], [[to-signal|`toSignal()`]], [[effect|`effect()`]], and [[http-client|HttpClient]] requests that completed.
- **What you clean up:** your own `subscribe()` calls on long-lived observables (`interval`, `fromEvent`, store selects, subjects in services), timers, listeners added with `addEventListener`, and callbacks you register in a service.
- **Tools:** `takeUntilDestroyed()` in an [[injection-context|injection context]] (or pass a [[destroy-ref|`DestroyRef`]]), `DestroyRef.onDestroy()`, or `ngOnDestroy()` in older code. `Renderer2.listen()` returns a function that removes the listener.
- **HTTP is usually safe:** an HttpClient request completes after one response, so its subscription ends by itself. Still cancel it on destroy when the response would update a destroyed screen.
- **Find leaks** with Chrome DevTools → Memory: take a heap snapshot, open and close the screen a few times, take another, and compare. "Detached" [[dom|DOM]] elements and growing counts of your component class are the signs.

## Say it like this

"A memory leak in Angular is work that outlives its component: a subscription, a timer, a window listener or a callback kept by a service. Destroying the component doesn't stop them. I use takeUntilDestroyed, toSignal or the async pipe for observables, and DestroyRef onDestroy for timers and listeners. In my demo I opened and closed each widget five times: every leaky version still had five copies working, and every fixed version had zero. toSignal needed no cleanup code at all."
