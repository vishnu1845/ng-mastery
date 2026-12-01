## Definition

**`toObservable()`** turns a [[signal|signal]] into an **[[observable|Observable]]** that emits the signal's value, and every later value, so you can use RxJS [[operator|operators]] on it: `debounceTime`, `switchMap`, `retry`. It is built on an **effect**, so it emits **asynchronously**, and several `set()` calls in a row become **one** emission with the last value.

## Example

```ts
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

export class UserSearch {
  private readonly api = inject(UsersApi);

  // SIGNAL IN
  readonly query = signal('');

  // RXJS IN THE MIDDLE, SIGNAL OUT
  readonly results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((q) => (q ? this.api.search(q) : of([]))),
    ),
    { initialValue: [] },
  );
}
```

## Key points

- **Measured in the demo:**

  | Code                                               | What arrived                                                       |
  | -------------------------------------------------- | ------------------------------------------------------------------ |
  | subscribe to `toObservable(source)`                | **0** values at once; `'start'` 50 ms later                        |
  | subscribe, then `set('a')`, `set('b')`, `set('c')` | 0 at once; then only **`'c'`**: `'start'`, `'a'`, `'b'` never came |
  | typing "pune" in the search box                    | 4 keystrokes, **1** request                                        |

- **Async, like an effect:** values arrive after Angular runs effects, not inside `set()`. Code that needs every single value (each keystroke, each click) should use an event or a `Subject`, not a signal.
- **It holds the latest value** (it uses a `ReplaySubject(1)` inside), so a late subscriber gets the current value.
- **Needs an [[injection-context|injection context]]**, like [[to-signal|`toSignal()`]]. It completes when that context is destroyed.
- **The round trip** `toSignal(toObservable(signal).pipe(...))` is the standard way to put time-based RxJS logic ([[debouncing|debounce]], cancel, retry) between two signals.
- For the simplest case, a debounced signal, Angular 22 also has the experimental `debounced()` (topic 25). For loading data from signals, `resource()` and `rxResource()` (topic 27) are often simpler.

## Say it like this

"toObservable turns a signal into an Observable, so I can use RxJS operators like debounceTime and switchMap on it, and then often turn the result back into a signal with toSignal. It's built on an effect, so it emits asynchronously, and several sets in a row become one emission. In my demo, three sets before the first emission produced only the last value, 'c'. For a search box that's perfect: typing 'pune' made one request. But it's not a way to catch every single event."
