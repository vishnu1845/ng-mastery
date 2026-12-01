## Definition

An effect callback receives **`onCleanup`**: a function that registers cleanup code. The cleanup runs **before the effect runs again**, and **when the effect is destroyed**. Use it to undo what the last run started: clear a timer, close a connection, remove a listener. **[[effect|`effect()`]]** also returns an **`EffectRef`**, whose **`destroy()`** stops the effect by hand.

## Example

```ts
export class PriceTicker {
  readonly symbol = input.required<string>();

  private readonly ref = effect((onCleanup) => {
    const symbol = this.symbol();
    const id = setInterval(() => this.poll(symbol), 1000);

    // CLEANUP: before the next run, and when the effect is destroyed
    onCleanup(() => clearInterval(id));
  });

  // STOP IT EARLY, without destroying the component
  stop(): void {
    this.ref.destroy();
  }
}
```

## Key points

- **Measured in the demo**, a ticker effect that starts an interval for the chosen stock:

  | After…                                           | Intervals running, no cleanup              | With `onCleanup`  |
  | ------------------------------------------------ | ------------------------------------------ | ----------------- |
  | showing it, then 3 symbol changes                | **4**                                      | **1**             |
  | hiding it (component destroyed)                  | **4**: a leak                              | **0**             |
  | show again, `effectRef.destroy()`, then a change | 5: no new ones, but the old ones still run | **0**, no restart |

- **Without cleanup**, each re-run adds a new interval and none is ever cleared. They keep running, and keep the [[component|component]] in memory, after it is gone.
- **Effects are destroyed automatically** with the component, [[directive|directive]] or [[service|service]] that created them (through its [[destroy-ref|`DestroyRef`]]). `destroy()` is for stopping one **earlier**.
- **An effect created outside an [[injection-context|injection context]]** (with `{ injector }`) lives as long as that [[injector|injector]], often the whole app. Keep the `EffectRef` and destroy it, or it leaks (topic 07, injection context).
- **One cleanup per run:** register it inside the run that created the resource, so it captures that run's `id`.
- In Angular 22, `onCleanup` is the only argument; for subscriptions and timers that should live with the component instead, `DestroyRef.onDestroy()` is still the tool (topic 12).

## Say it like this

"An effect callback gets onCleanup, which registers code that runs before the effect's next run and when the effect is destroyed. I use it to undo what the last run started, like clearing an interval. In my demo, a ticker effect without cleanup had four intervals running after three symbol changes, and they kept running after the component was gone. With onCleanup there was always one, and zero after hiding it. effect also returns an EffectRef, so I can call destroy to stop it early."
