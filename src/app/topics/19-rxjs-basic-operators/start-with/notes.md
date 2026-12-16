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

**Q: When do you use startWith?**

"startWith emits a value first, before anything from the source. I use it for a loading state that the HTTP result replaces, and with form valueChanges, which doesn't emit the current value until the user changes something. With startWith of the current value, the stream has a value immediately."
