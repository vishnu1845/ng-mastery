## Definition

**[[change-detector-ref|`ChangeDetectorRef`]]** is a [[component|component]]'s handle on its own [[change-detection|change detection]]. **`markForCheck()`** marks the view and its ancestors so the next [[tick|tick]] refreshes them (and, [[zoneless|zoneless]], schedules that tick). **`detectChanges()`** refreshes this view and its children **right now**, synchronously. **`detach()`** takes the view out of automatic change detection; **`reattach()`** puts it back. Inject it with `inject(ChangeDetectorRef)`.

## Example

```ts
@Component({ template: `<p>{{ price }}</p>` })
export class Ticker {
  private readonly cdr = inject(ChangeDetectorRef);
  price = 100;

  // MANUAL CONTROL: many price changes a second, 1 screen update a second
  constructor() {
    afterNextRender(() => {
      this.cdr.detach();
      setInterval(() => this.cdr.detectChanges(), 1000);
    });
  }

  // A CALLBACK Angular doesn't know about (a socket, a library, a timer)
  onPrice(next: number) {
    this.price = next;
    this.cdr.markForCheck(); // "refresh me on the next tick" (ignored while detached)
  }
}
```

## Key points

- **Measured in the demo** (zoneless; "ticks" = app-wide change detection runs):

  | What                                                             | Result                                                 |
  | ---------------------------------------------------------------- | ------------------------------------------------------ |
  | `setTimeout(() => this.price++)`                                 | screen "price **100**", 0 ticks                        |
  | `setTimeout(() => { this.price++; this.cdr.markForCheck(); })`   | screen 101, **1 tick**: `markForCheck()` scheduled it  |
  | `this.price++; this.cdr.detectChanges()`                         | the very next line reads 101, **0 ticks**: no app tick |
  | Parent's title and child's price change; child `detectChanges()` | child shows 105, parent still "Ramen Inc."             |
  | `detach()`, then `volume.set(5)`, a signal                       | screen volume **0**: a detached view ignores signals   |
  | `detach()`, then `price++` and `markForCheck()`                  | screen 100                                             |
  | `detach()`, `price++`, `detectChanges()`                         | screen 101: manual refresh still works                 |
  | `detach()`, `volume.set(5)`, then `reattach()`                   | screen volume 5                                        |

- **`markForCheck()` vs `detectChanges()`:** `markForCheck()` is a request, batched into the next tick, and it marks the path up to the root, so [[onpush|OnPush]] ancestors refresh too. `detectChanges()` works now and only downwards, from this view.
- **Prefer [[signal|signals]].** A signal the [[template|template]] reads does what `markForCheck()` does, for exactly the views that read it. Keep `markForCheck()` for code you can't change to signals: callbacks from libraries, old `@Input()` setters, RxJS subscriptions without the async [[pipe|pipe]].
- **`detectChanges()` in a constructor or `ngOnInit()`** of a parent-checked component is a smell; it usually hides an NG0100 instead of fixing it.
- **`detach()` is for hot views:** tickers, charts, game loops. Remember to `reattach()` or keep calling `detectChanges()`; a detached view is frozen.
- `checkNoChanges()` runs the NG0100 check by hand; it does nothing in production builds.

## Say it like this

"ChangeDetectorRef is a component's handle on its own change detection. markForCheck marks the view and its ancestors for the next tick, and in a zoneless app it schedules that tick. detectChanges refreshes this view and its children right now. detach takes the view out of automatic updates, and reattach puts it back. In my demo markForCheck made a timer's change appear with one tick, detectChanges updated the screen on the very next line, and a detached view ignored even a signal until I reattached it."
