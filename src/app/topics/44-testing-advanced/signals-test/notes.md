## Definition

**Signals** are plain values in tests: set them, then call them to read. A **`computed`** needs nothing special; it recalculates when you read it. An **`effect`** is different: it must be created in an **[[injection-context|injection context]]** and it runs later, when Angular flushes effects. In a test, create the class inside `TestBed.runInInjectionContext()` and call **`TestBed.tick()`** to run pending effects (it replaced `TestBed.flushEffects()`). For [[component|components]], `await fixture.whenStable()` does the same.

## Example

```ts
it('an effect runs on TestBed.tick()', () => {
  const totals = TestBed.runInInjectionContext(() => new OrderTotals());
  TestBed.tick();
  totals.bowls.set(3);
  TestBed.tick();

  expect(totals.log).toEqual(['bowls: 0', 'bowls: 3']);
});
```

## Key points

- **Measured in the demo:**

  | Measured                                                             | Result                                                                   |
  | -------------------------------------------------------------------- | ------------------------------------------------------------------------ |
  | `signal(2)`, `computed(× 980)`, then `set(3)`                        | 1960 → 2940, no TestBed, no injector                                     |
  | `new OrderTotals()` (calls `effect()`)                               | `NG0203: effect() can only be used within an injection context…`         |
  | In `runInInjectionContext`: created / `tick()` / `set(3)` / `tick()` | `[]` → `["bowls: 0"]` → still `["bowls: 0"]` → `["bowls: 0","bowls: 3"]` |
  | `set(1)`, `set(2)`, `set(3)`, then one `tick()`                      | `["bowls: 0","bowls: 3"]`: the effect saw only the last value            |
  | A component: `set(4)` right away / after `whenStable()`              | `"1 bowls · 980 yen"` / `"4 bowls · 3920 yen"`                           |

- **Effects don't run at `set()`.** They are scheduled; a test that reads the effect's result right after `set()` sees the old state. Call `TestBed.tick()` ([[service|services]]) or `await fixture.whenStable()` (components).
- **Effects are batched:** three sets before one [[tick|tick]] produce one run with the final value. Test the final state, not every step.
- Test **computed** and **[[linked-signal|linkedSignal]]** logic directly: set the sources, read the result. No [[testbed|TestBed]] needed.
- `TestBed.flushEffects()` still works but is deprecated: use `TestBed.tick()`, which also runs [[change-detection|change detection]].
- Prefer testing what an effect **does** (the [[dom|DOM]], a call to a fake) over the effect itself.

## Say it like this

"Signals are easy to test: set them and read them, and a computed recalculates on read without TestBed. Effects need an injection context and they run later, so I create the class inside runInInjectionContext and call TestBed.tick before checking. In the demo, creating it with new failed with NG0203 for effect. After set three, the log still had only bowls 0 until the tick, and three sets before one tick produced a single run with the last value, bowls 3."
