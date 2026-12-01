## Definition

**`outputFromObservable(obs$)`** creates a [[component|component]] **output** from an [[observable|Observable]]: every value the Observable emits is emitted as an output event, and the subscription ends when the component is destroyed. **`outputToObservable(output)`** does the reverse: it turns a component's output into an Observable that **completes** when the component is destroyed.

## Example

```ts
import { outputFromObservable, outputToObservable } from '@angular/core/rxjs-interop';

// CHILD: an output made from an Observable
export class Stopwatch {
  readonly tick = outputFromObservable(interval(500).pipe(map((n) => n + 1)));
  readonly lap = output<number>();
}

// PARENT TEMPLATE: listened to like any output
// <app-stopwatch (tick)="ticks.set($event)" (lap)="laps.update((l) => [...l, $event])" />

// CODE THAT NEEDS RXJS ON AN OUTPUT: e.g. a dynamically created component
const ref = viewContainer.createComponent(Stopwatch);
outputToObservable(ref.instance.lap)
  .pipe(debounceTime(300))
  .subscribe((lap) => console.log('settled on lap', lap));
```

## Key points

- **Measured in the demo:**

  | Code                                                       | Result                                             |
  | ---------------------------------------------------------- | -------------------------------------------------- |
  | the stopwatch in the template, removed after ~1.5 s        | ticks stopped at **3**: nothing after removal      |
  | `outputFromObservable(source$)`, two listeners             | `source$` subscribed **2** times: one per listener |
  | listen 350 ms to an `interval(100)` output, destroy, wait  | **3** ticks before, **0** after                    |
  | `outputToObservable(probe.saved)`, emit `'draft'`, destroy | `next("draft")`, then **`complete`**               |

- **One subscription per listener:** a [[cold-observable|cold Observable]] runs once for each parent listening. Share it (`share()`, topic 22) if it is expensive.
- **Only values become events.** An error or a `complete` from the source is not passed to the parent as an event. Handle errors in the stream.
- **Most of the time, [[output|`output()`]] is enough.** `outputFromObservable()` is for a component whose events already are an Observable (a `fromEvent`, a form's `valueChanges`). `outputToObservable()` is for code that subscribes to outputs itself, like [[dynamic-component|dynamic components]] (topic 14), and wants RxJS [[operator|operators]] or completion.
- **The old way:** `@Output() tick = new EventEmitter()`; an [[event-emitter|`EventEmitter`]] is a [[subject|Subject]], so it was already an Observable. With `output()`, use these helpers instead.

## Say it like this

"outputFromObservable turns an Observable into a component output, so each value becomes an event, and it stops when the component is destroyed. outputToObservable goes the other way: it turns an output into an Observable that completes when the component is destroyed, useful with dynamic components. In my demo, a stopwatch's ticks stopped the moment I removed it, and an output turned into an Observable gave next, then complete on destroy. One catch: each listener gets its own subscription to the source."
