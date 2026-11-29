## Definition

**`withLatestFrom`** combines each value of the **source** with the **latest value** of another observable. **Only the source triggers an emission**: the other stream is just read, never waited for, and its own new values emit nothing.

## Example

```ts
import { withLatestFrom } from 'rxjs';

// SAVE WITH THE CURRENT SETTINGS: the click decides WHEN, the settings only give WHAT
this.saveClicks$
  .pipe(
    withLatestFrom(this.settings$),
    switchMap(([, settings]) => this.api.save(this.form.value, settings)), // topic 21
  )
  .subscribe();
```

## Key points

- **Measured in the demo**, `clicks$` every 400 ms (c1 to c4), `prices$` every 500 ms (p1 to p5):

  | Operator                                | Output                                                        |
  | --------------------------------------- | ------------------------------------------------------------- |
  | `clicks$.pipe(withLatestFrom(prices$))` | c2,p1 → c3,p2 → c4,p3 → complete                              |
  | `combineLatest([clicks$, prices$])`     | c1,p1 → c2,p1 → c2,p2 → c3,p2 → c3,p3 → c4,p3 → c4,p4 → c4,p5 |

  **3 emissions instead of 8**: new prices alone emitted nothing. And **c1 was dropped**: at 400 ms there was no price yet.

- ⚠️ **Values from the source before the other has emitted are lost**, not delayed. In the Buy demo, clicks before the first price tick don't become orders. If that matters, give the other stream a starting value (`startWith`, or a [[behavior-subject|BehaviorSubject]]).
- **It completes when the source completes.** The other stream completing changes nothing.
- **It's an [[operator|operator]]** (used in `pipe()`), unlike `combineLatest`, `zip` and `forkJoin`, which are creation functions.
- **Typical uses:** a click plus the current form or settings, an action plus the current state in an NgRx effect (topic 38), a key press plus the current selection.

## Say it like this

"withLatestFrom combines each value of the source with the latest value of another stream, but only the source triggers an emission. The other stream is just read. So a save click with withLatestFrom on the settings gives me the settings at the moment of the click, and changing the settings alone does nothing. In my demo it emitted three times where combineLatest emitted eight. The catch is that if the source emits before the other stream has any value, that source value is simply dropped, so I make sure the other stream has a starting value."
