## Definition

The server sends the HTML as soon as the app is **stable**: no pending tasks left. Angular tracks its own async work as **pending tasks**: HTTP requests, router navigations, [[defer-block|`@defer`]] loading. Work Angular doesn't know about, like a plain `setTimeout` or a third-party promise, is **not waited for**: the server renders whatever is on screen at that moment. **`PendingTasks`** lets you add your own: `pendingTasks.run(async () => …)` keeps the app unstable until the function ends, `add()` returns a function that removes the task, and the RxJS [[operator|operator]] **`pendingUntilEvent()`** keeps it unstable until an observable emits. `ApplicationRef.isStable` and `whenStable()` show the state.

## Example

```ts
export class SalesReport {
  readonly plain = signal('Loading…');
  readonly tracked = signal('Loading…');
  readonly top = httpResource<Product[]>(() => 'api/products?page=1&limit=5&delay=600');

  constructor() {
    setTimeout(() => this.plain.set('Ready'), 800); // the server doesn't wait for this
    inject(PendingTasks).run(async () => {
      await later(300);
      this.tracked.set('Ready'); // the server waits for this
    });
  }
}
```

## Key points

- **Measured in the demo:**

  | What                                                                 | Result                                                                                        |
  | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
  | The prerendered report page                                          | `setTimeout`: **"Loading…"** · `pendingTasks.run`: **"Ready"** · `httpResource`: "5 products" |
  | `const remove = pendingTasks.add()`, then `remove()`                 | `isStable` while open: **false** · after `remove()`: true                                     |
  | `pendingTasks.run(async () => { await 200 ms })`                     | `isStable` right after: false · `whenStable()` resolved after the function                    |
  | `timer(200).pipe(pendingUntilEvent()).subscribe()`                   | `isStable` before it emits: false · after: true                                               |
  | `add()` and never `remove()`: does `whenStable()` resolve in 500 ms? | **false**: the server would wait for it until its own timeout                                 |

- **The "Loading…" bug:** [[ssr|SSR]] pages that show a spinner in the HTML usually load data with something Angular doesn't track. Use [[http-client|`HttpClient`]]/`httpResource` (tracked by themselves) or wrap the work in `pendingTasks.run()`.
- **Always remove a task:** a task that never ends keeps the app unstable forever. On the server that means a slow or timed-out render; in the browser it stops the HTTP transfer cache and [[event-replay|event replay]] from finishing. Use `try/finally`, or `run()`, which removes the task for you.
- **Timers that never end** (polling, `setInterval`, a clock) should start in the browser only (`afterNextRender()`), not on the server.
- **In development, `provideClientHydration()` adds a stability check:** if the app is not stable after about 9 seconds, the console prints "Application did not stabilize" with the pending tasks that are still open.
- **API status in v22:** `PendingTasks` is stable, `run()` is in developer preview, and `pendingUntilEvent()` is in developer preview.

## Say it like this

"The server sends the HTML once the app is stable, meaning no pending tasks are left. Angular tracks HTTP, navigation and defer loading itself, but not a plain setTimeout, so that data misses the server HTML. PendingTasks fixes it: run wraps an async function, add returns a remove function, and pendingUntilEvent does it for observables. In my demo the report rendered on the server showed Loading for the setTimeout but Ready for the pendingTasks.run work, and a task that was never removed kept whenStable from resolving."
