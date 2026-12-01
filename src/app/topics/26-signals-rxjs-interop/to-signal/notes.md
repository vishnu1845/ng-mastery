## Definition

**`toSignal()`** turns an [[observable|Observable]] into a **[[signal|signal]]** that always holds its **latest value**. It subscribes **once, right away**, and unsubscribes when the [[component|component]] (or [[service|service]]) is destroyed, so you never call `subscribe()` or `unsubscribe()`. Until the first value arrives, the signal is `undefined`, or the **`initialValue`** you give it.

## Example

```ts
import { toSignal } from '@angular/core/rxjs-interop';

export class Dashboard {
  private readonly api = inject(UsersApi);
  private readonly auth = inject(AuthStore); // has a BehaviorSubject

  // ASYNC (HTTP): give a starting value
  readonly users = toSignal(this.api.list(), { initialValue: [] });

  // ALWAYS HAS A VALUE (BehaviorSubject): requireSync, so no undefined in the type
  readonly user = toSignal(this.auth.user$, { requireSync: true });
}
```

```html
<p>{{ users().length }} users, logged in as {{ user().name }}</p>
```

## Key points

- **Measured in the demo:**

  | Code                                             | Result                                                  |
  | ------------------------------------------------ | ------------------------------------------------------- |
  | `toSignal(timer(300).pipe(map(() => 'loaded')))` | `undefined` at once, `loaded` after 400 ms              |
  | the same with `{ initialValue: 'loading' }`      | `loading` at once, `loaded` after 400 ms                |
  | a `BehaviorSubject` with `{ requireSync: true }` | `"Asha"` at once, typed `Signal<string>`                |
  | an async `timer` with `{ requireSync: true }`    | throws **NG0601**                                       |
  | `toSignal(throwError(…))`, then read it          | **reading the signal throws** "API down"                |
  | created but never read                           | subscribed **1** time anyway                            |
  | inside a `computed()`, read 3 times              | dev: throws **NG0602**; production: **3 subscriptions** |

- **It is eager**, unlike a [[template|template]]'s [[async-pipe|`async` pipe]]: the subscription starts when `toSignal()` runs, read or not. With HTTP, creating it **sends the request**.
- **Errors are thrown on read**, wherever the signal is read (the template too). Handle them in the stream first: `catchError(() => of([]))` before `toSignal()`.
- **Needs an [[injection-context|injection context]]** (a field or the constructor), because it uses [[destroy-ref|`DestroyRef`]] to unsubscribe. Elsewhere, pass `{ injector }`, or `{ manualCleanup: true }` for a stream that completes by itself.
- **Call it once.** In a [[computed|`computed()`]] or a method the template calls, it would subscribe again on every run.
- **Options:** `initialValue`, `requireSync`, `equal` (topic 25), `injector`, `manualCleanup`.

## Say it like this

"toSignal turns an Observable into a signal that holds its latest value. It subscribes right away and unsubscribes when the component is destroyed, so no manual subscribe. Until the first value it's undefined, unless I pass an initialValue, or requireSync for a BehaviorSubject. In my demo, requireSync on an async timer threw NG0601, and an error in the stream was thrown when the signal was read. It's eager: created and never read, it still subscribed, so an HTTP call would go out."
