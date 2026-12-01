## Definition

**`untracked()`** reads [[signal|signals]] **without making them a dependency**. Inside a [[computed|`computed()`]] or [[effect|`effect()`]], every signal you read is tracked, so a change to it re-runs the code. Wrap a read in `untracked(() => ...)` when you need the current value but don't want to react to it.

## Example

```ts
export class Counter {
  readonly count = signal(0);
  readonly user = signal('Vishnu');

  constructor() {
    // ❌ re-runs when count OR user changes
    effect(() => this.save(`count ${this.count()} by ${this.user()}`));

    // ✅ re-runs only when count changes; user is just read
    effect(() => {
      const count = this.count();
      untracked(() => this.save(`count ${count} by ${this.user()}`));
    });
  }
}
```

## Key points

- **Measured in the demo**: count + 1 once, change the user twice, change the theme once:

  | Effect                                           | Runs (including the first) |
  | ------------------------------------------------ | -------------------------- |
  | reads `count()` and `user()`                     | **4**                      |
  | reads `count()`, `user()` inside `untracked`     | **2**                      |
  | calls `describe(count())`, which reads `theme()` | **3**: the theme counted   |
  | the same call wrapped in `untracked`             | **2**                      |

- **Hidden dependencies:** every signal read during the run is tracked, **including reads inside functions you call**: a [[service|service]] method, a logger, a helper. Wrapping the call in `untracked()` is the safe default for "do something" code inside an effect.
- **Pattern:** read the signals you want to react to **first**, at the top of the effect, then do the work inside `untracked()`.
- **It returns the value:** `const name = untracked(this.user)` or `untracked(() => this.user())` both work.
- In a [[template|template]], there is no `untracked()`: everything the template reads is tracked, which is what you want there.

## Say it like this

"untracked reads a signal without making it a dependency. Inside an effect or computed, every signal I read is tracked, so changing it re-runs the code. When I only need the current value, I wrap the read in untracked. In my demo an effect that read count and user re-ran on every user change, and with user inside untracked it only re-ran for count. It also catches hidden reads: a helper that read the theme made the effect re-run until I wrapped the call."
