## Definition

**`startWith(value)`** emits a value **first**, right away, before anything from the source. **`endWith(value)`** emits a value **last**, when the source completes. **`defaultIfEmpty(value)`** emits a value **only if** the source completes without emitting anything.

## Example

```ts
import { map, startWith } from 'rxjs';

// A LOADING STATE IN ONE STREAM
readonly profile$ = this.api.loadProfile().pipe(
  map((name) => ({ loading: false, name })),
  startWith({ loading: true, name: null }),
);

// A FORM FIELD: include the value it already has
this.city.valueChanges.pipe(startWith(this.city.value));
```

## Key points

- **Measured in the demo**, `data$` emits `'data'` after 1200 ms:

  | Pipe                                 | Output                      |
  | ------------------------------------ | --------------------------- |
  | `startWith('loading')`               | **loading** (at 0 ms), data |
  | `endWith('done')`                    | data, **done**              |
  | `EMPTY.pipe(defaultIfEmpty('none'))` | none                        |

- ⚠️ **`valueChanges` misses the starting value.** Measured with a field that starts as "Pune": `city.valueChanges` showed **nothing** until I typed, while `valueChanges.pipe(startWith(city.value))` showed **Pune** at once. Without `startWith`, a filter based on a form shows nothing on the first load.
- **The loading state, measured:** the [[template|template]] received `loading: true` at **0 ms** and `loading: false, name: Naruto` at **801 ms**: one stream, two states, no extra flag.
- **`startWith` is synchronous:** the first value arrives during `subscribe()`, like a [[behavior-subject|BehaviorSubject]]'s.
- **`startWith(1, 2)`** emits several values first.
- With [[signal|signals]], `toSignal(obs$, { initialValue })` covers the same need (topic 26).

## Say it like this

"startWith emits a value first, right away, before anything from the source. I use it for two things: a loading state, where the stream starts with loading true and the HTTP result replaces it, and form valueChanges, which doesn't emit the current value until the user changes something. In my demo the plain valueChanges showed nothing, and with startWith of the current value it showed Pune immediately. endWith is the opposite, a last value when the source completes, and defaultIfEmpty gives a fallback when the source completes without emitting anything."
