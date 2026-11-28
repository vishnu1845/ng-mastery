## Definition

**`firstValueFrom()`** and **`lastValueFrom()`** turn an [[observable|Observable]] into a [[promise|Promise]], so we can `await` it. `firstValueFrom` resolves with the **first** value and unsubscribes. `lastValueFrom` waits for **complete** and resolves with the **last** value. They replace **`toPromise()`**, which is deprecated.

## Example

```ts
import { firstValueFrom, lastValueFrom } from 'rxjs';

// A ONE-OFF VALUE IN ASYNC CODE
async save(): Promise<void> {
  try {
    const user = await firstValueFrom(this.http.get<User>('/api/user'));
    console.log(user.name);
  } catch (error) {
    // an Observable error becomes a rejected Promise
  }
}

// NOTHING EMITTED? Give a default instead of an error
const items = await firstValueFrom(items$, { defaultValue: [] });

// 🕰 DEPRECATED: resolves with undefined when nothing was emitted
const old = await this.http.get<User>('/api/user').toPromise();
```

## Key points

- **Measured in the demo**, each line awaited in `try/catch`:

  | Code                                                       | Result                                           |
  | ---------------------------------------------------------- | ------------------------------------------------ |
  | `firstValueFrom(interval(300))`                            | `0` after 301 ms, then the interval **stopped**  |
  | `lastValueFrom(of(1, 2, 3))`                               | `3` after 0 ms                                   |
  | `lastValueFrom(interval(300).pipe(take(3)))`               | `2` after 901 ms                                 |
  | `firstValueFrom(EMPTY)`                                    | ✗ **EmptyError: no elements in sequence**        |
  | `firstValueFrom(EMPTY, { defaultValue: 'none' })`          | `"none"`                                         |
  | `firstValueFrom(throwError(() => new Error('Not found')))` | ✗ Error: Not found (caught by `try/catch`)       |
  | `lastValueFrom(interval(300))`                             | ✗ still waiting after 2000 ms: **never settles** |

- ⚠️ **`lastValueFrom` needs a stream that completes.** On `interval`, a `Subject` or `valueChanges` it waits forever, and the subscription stays open. Use `firstValueFrom`, or add `take(n)`.
- **`firstValueFrom` unsubscribes itself** after the first value: 700 ms later the interval had ticked only once.
- **For `HttpClient` both give the same result**, because a request emits one response and completes. `firstValueFrom` is the usual choice.
- **Why `toPromise()` was deprecated:** it resolved with `undefined` when the Observable completed without a value, which hid bugs. The new functions throw `EmptyError`, or use `defaultValue`. RxJS 7 marks `toPromise()` for removal in version 8.
- **When to convert:** an `async` function that needs one value (an app initializer, a guard or a resolver written with `async`, a test). For anything shown in a [[template|template]], keep the Observable or use `toSignal()` (topic 26).

## Say it like this

"firstValueFrom and lastValueFrom turn an Observable into a Promise so I can await it. firstValueFrom resolves with the first value and unsubscribes, lastValueFrom waits for complete and gives the last value. They replaced toPromise, which is deprecated because it resolved with undefined when nothing was emitted; now we get an EmptyError, or we pass a defaultValue. An error in the Observable becomes a rejected Promise, so try/catch works. The trap is lastValueFrom on a stream that never completes, like an interval: in my demo it was still waiting after two seconds, and it would wait forever. For an HTTP call I use firstValueFrom."
