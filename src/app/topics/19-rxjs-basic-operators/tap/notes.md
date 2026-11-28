## Definition

**`tap`** runs a **side effect** for each value (logging, saving to a [[signal|signal]], starting a spinner) and passes the value on **unchanged**. Whatever the function returns is ignored.

## Example

```ts
import { finalize, tap } from 'rxjs';

this.http.get<User[]>('/api/users').pipe(
  tap((users) => console.log('loaded', users.length)), // look, don't change
  tap({
    subscribe: () => this.loading.set(true),
    finalize: () => this.loading.set(false), // on complete, error OR unsubscribe
  }),
);
```

## Key points

- **Measured in the demo**, `numbers$` emits 1 to 5:

  | Pipe                 | Output                                     |
  | -------------------- | ------------------------------------------ |
  | `tap((n) => log(n))` | 1 2 3 4 5, and 5 log calls                 |
  | `tap((n) => n * 10)` | 1 2 3 4 5: the return value is **ignored** |
  | `map((n) => n * 10)` | 10 20 30 40 50                             |

- ⚠️ **`tap` runs once per subscriber.** On `of(1, 2, 3).pipe(tap(count))`, one subscriber → **3** calls, two subscribers → **6**. A side effect in `tap` (like an analytics call) repeats for every subscription.
- **The full [[observer|observer]]**, measured on `interval(300).pipe(take(3), tap({...}))`:

  | How it ended           | Hooks, in order                                               |
  | ---------------------- | ------------------------------------------------------------- |
  | completed              | subscribe → next(0) → next(1) → next(2) → complete → finalize |
  | unsubscribed at 500 ms | subscribe → next(0) → **unsubscribe** → finalize              |

  `unsubscribe` only fires when stopped early. `finalize` always fires last, however it ended (the `finalize()` [[operator|operator]] does the same, topic 22). These hooks were added in RxJS 7.3.

- **Use it for:** logging and debugging, setting loading flags, writing a value to a signal or a cache. **Don't** use it to change the value (that's `map`), and avoid subscribing to other [[observable|Observables]] inside it (that's `switchMap`, topic 21).

## Say it like this

"tap is for side effects: it runs my function for each value and passes the value on unchanged, and whatever the function returns is ignored. I use it for logging, setting a loading flag, or saving a value somewhere. Two things I measured: it runs once per subscriber, so with two subscribers the side effect happens twice; and tap also accepts a full observer with subscribe, unsubscribe and finalize hooks, where finalize always runs last, whether the stream completed, failed or was unsubscribed. If I want to change the value, that's map, not tap."
