## Definition

The **[[injection-context|injection context]]** is the moment when Angular is creating something and **`inject()` is allowed**: field initializers, the constructor, [[provider|provider]] factories, and functional guards, resolvers and interceptors. Outside it, in a click handler, `ngOnInit`, a `setTimeout` or a `subscribe` callback, `inject()` throws **[NG0203](/errors/ng0203)**.

## Example

```ts
export class Report {
  private readonly injector = inject(Injector); // field: allowed
  protected readonly start = injectStartTime(); // a helper that calls inject(): allowed here

  onClick() {
    inject(Clock); // ❌ NG0203
    runInInjectionContext(this.injector, () => inject(Clock)); // ✅
    this.injector.get(Clock); // ✅ works anywhere
    effect(() => this.count(), { injector: this.injector }); // ✅
  }
}

// A REUSABLE HELPER: fails early, with its own name in the message
export function injectStartTime(): string {
  assertInInjectionContext(injectStartTime);
  return inject(Clock).startedAt;
}
```

## Key points

- **Measured in the demo**, every line run from a click handler:

  | Code                                                        | Result   |
  | ----------------------------------------------------------- | -------- |
  | `inject(Clock)`                                             | ✗ NG0203 |
  | `runInInjectionContext(this.injector, () => inject(Clock))` | ✓        |
  | `this.injector.get(Clock)`                                  | ✓        |
  | `injectStartTime()` (uses `assertInInjectionContext`)       | ✗ NG0203 |
  | `effect(() => …)`                                           | ✗ NG0203 |
  | `effect(() => …, { injector: this.injector })`              | ✓        |

  The same `injectStartTime()` worked in a field initializer.

- **Save the [[injector|injector]], use it later:** `inject(Injector)` in a field, then `runInInjectionContext()` or `injector.get()` when the code runs. [[effect|`effect()`]], `toSignal()`, `afterNextRender()` and `takeUntilDestroyed()` take an `injector` (or `destroyRef`) option for the same reason.
- **`assertInInjectionContext(fn)`** makes a reusable `injectX()` helper fail at once, and in development the message names it: "injectStartTime() can only be used within an injection context…". Production builds throw the bare code.
- **Functional guards, resolvers and interceptors** run inside an injection context, which is why they can call `inject()` even though they're plain functions.
- **Rule of thumb:** inject in fields, keep the [[service|services]] as fields, and call their methods anywhere.

## Say it like this

"The injection context is the window where Angular is creating something, so inject is allowed: field initializers, the constructor, factories, and functional guards or interceptors. Outside it, like in a click handler or ngOnInit, inject throws NG0203. The fix is to inject in a field and keep the result, or, when I really need it later, save the Injector in a field and use runInInjectionContext or injector.get. Functions like effect and toSignal take an injector option for the same reason. And when I write a reusable inject helper, I start it with assertInInjectionContext, so it fails immediately with a clear message."
