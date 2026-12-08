## Definition

**[[change-detection|Change detection]]** is how Angular keeps the screen in step with your data. When something might have changed, Angular runs a **[[tick|tick]]**: it walks the [[component|component]] tree from the root, re-reads the bindings of the views that need it, and updates only the [[dom|DOM]] nodes whose values changed. In a **[[zoneless|zoneless]]** app (the default since v21) Angular does not guess when to tick: it is _told_, by a [[signal|signal]] a [[template|template]] reads, a template event, the [[async-pipe|async pipe]], or `markForCheck()`.

## Example

```ts
@Component({
  template: `
    <p>{{ fromSignal() }}</p>
    <p>{{ fromField }}</p>
    <button (click)="fieldNow()">+1</button>
  `,
})
export class Triggers {
  readonly fromSignal = signal(0);
  fromField = 0;

  setSignal() {
    this.fromSignal.update((n) => n + 1); // Angular is told: a tick is scheduled
  }

  fieldLater() {
    setTimeout(() => this.fromField++); // nobody tells Angular: the screen stays old
  }

  fieldNow() {
    this.fromField++; // a template event: the view is marked, a tick is scheduled
  }
}
```

## Key points

- **Measured in the demo** (this site is zoneless):

  | What                                            | Result                                                                    |
  | ----------------------------------------------- | ------------------------------------------------------------------------- |
  | `signal.update()`, then read the screen         | at once **0**; after a microtask **0**; after `appRef.whenStable()` **1** |
  | `signal.update()` three times in a row          | screen 3, **1 tick**: the changes are batched                             |
  | `setTimeout(() => this.field++)`                | field 1, screen **0**, **0 ticks**                                        |
  | `(click)` handler does `this.field++`           | field 1, screen 1, 1 tick                                                 |
  | `subject.next(1)` with `{{ stream \| async }}`  | screen 1, 1 tick: the async pipe calls `markForCheck()`                   |
  | `signal.update()`, then `appRef.tick()` by hand | the screen shows it on the next line: a tick is synchronous               |

- **What schedules a tick (zoneless):** a signal read in a template changes · an event handled by a template listener · `markForCheck()` (the async [[pipe|pipe]] calls it) · a view attached or removed. A timer, a `fetch()` or a promise that changes a **plain field** schedules nothing.
- **The tick comes later, not at once.** The scheduler waits for the current task to finish (a `setTimeout` racing a `requestAnimationFrame`), so many changes in one task become **one** tick.
- **Top-down, once.** A tick visits the tree from the root to the leaves. Data flows down through inputs, so one pass is enough. A value that changes _during_ the pass is a bug: NG0100 (lesson "NG0100").
- **What gets refreshed:** [[onpush|OnPush]] views only when marked (lesson "OnPush vs Eager"); with signals, only the views that read the changed signal (lesson "Signals: refreshing only what changed").

## Say it like this

"Change detection keeps the screen in step with the data. Angular runs a tick: it walks the component tree from the root and updates only the DOM values that changed. In a zoneless app Angular must be told when to tick: by a signal the template reads, a template event, the async pipe, or markForCheck. In my demo three signal updates gave one tick, and the screen changed only after the current task. A setTimeout that changed a plain field gave no tick at all, so the screen stayed old."
