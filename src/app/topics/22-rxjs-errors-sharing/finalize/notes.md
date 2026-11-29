## Definition

**`finalize`** runs a callback **when the stream ends, however it ends**: on complete, on error, or on unsubscribe. It is RxJS's `finally`. Use it for cleanup that must always happen, like **switching off a loading spinner**.

## Example

```ts
import { finalize } from 'rxjs';

// THE LOADING FLAG PATTERN
this.loading.set(true);
this.api
  .getProfile()
  .pipe(finalize(() => this.loading.set(false))) // ✅ always runs
  .subscribe({
    next: (profile) => this.profile.set(profile),
    error: () => this.message.set('Could not load the profile'),
  });

// ❌ ONLY IN NEXT: an error or a cancel leaves the spinner on forever
this.api.getProfile().subscribe({
  next: (profile) => {
    this.profile.set(profile);
    this.loading.set(false);
  },
});
```

## Key points

- **Measured in the demo**, a 600 ms request, two loading flags:

  | Request ends                      | Order of events                   | `loading` (finalize) | `loading` (in next) |
  | --------------------------------- | --------------------------------- | -------------------- | ------------------- |
  | succeeds                          | next, complete, **then finalize** | false                | false               |
  | fails                             | error, then finalize              | false                | ❌ **stuck true**   |
  | cancelled (unsubscribe at 200 ms) | unsubscribe, then finalize        | false                | ❌ **stuck true**   |

- **It runs after the subscriber's callbacks**, so by the time it runs, `next` and `complete` (or `error`) have already happened.
- **The callback gets no value and no error.** It only knows the stream ended. To react to the error, use [[catch-error|`catchError`]] or the `error` callback.
- **Cancelling counts.** When a [[switch-map|`switchMap`]] cancels an old request, or the [[component|component]] is destroyed and unsubscribes, `finalize` still runs. That is exactly when the "only in next" spinner gets stuck.
- **Position in the pipe:** put it near the end, so it runs once for the whole chain. A `finalize` before a [[retry|`retry`]] runs once per try.
- `tap({ finalize })` does the same job inside a `tap` (topic 19).

## Say it like this

"finalize runs a callback when the stream ends, however it ends: complete, error or unsubscribe. It's like finally in a try/catch. I use it for cleanup that must always happen, mostly switching off a loading spinner. In my demo, I turned the loading flag off in two places: in finalize, and only in the next callback. When the request succeeded, both were fine. When it failed, or when I cancelled it at 200 milliseconds, the next-only flag stayed true forever, and the finalize one went back to false. The order was next, complete, then finalize."
