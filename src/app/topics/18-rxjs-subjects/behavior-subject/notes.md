## Definition

A **BehaviorSubject** is a [[subject|Subject]] that **requires an initial value** and always holds a **current value**. It gives that value to every new subscriber **immediately**, and we can read it any time with `.value`. That's why it's used for shared state, while a plain Subject is used for one-off events.

## Example

```ts
import { BehaviorSubject } from 'rxjs';

@Service()
export class ThemeStore {
  private readonly theme = new BehaviorSubject<'light' | 'dark'>('light'); // initial value
  readonly theme$ = this.theme.asObservable();

  toggle(): void {
    this.theme.next(this.theme.value === 'light' ? 'dark' : 'light'); // .value: read now
  }
}

// a component that subscribes later still gets the current theme at once
this.store.theme$.subscribe((theme) => this.theme.set(theme));
```

## Key points

- **Measured in the demo**, each line on a fresh `new BehaviorSubject(5)`:

  | Code                                 | Result                               |
  | ------------------------------------ | ------------------------------------ |
  | `subject.value`                      | `5`                                  |
  | log before, `subscribe`, log after   | before → **5** → after (synchronous) |
  | `complete()`, then `.value`          | `5`, still readable                  |
  | `complete()`, then a late subscriber | ⚠️ **only `complete`**, no value     |
  | `error(boom)`, then `.value`         | ⚠️ **throws** Error: boom            |

- **Subject vs BehaviorSubject**, same steps on both:

  | Steps                                            | Subject | BehaviorSubject(0) |
  | ------------------------------------------------ | ------- | ------------------ |
  | `next(1)` with nobody subscribed, then subscribe | nothing | **1**              |
  | subscribe before any `next()`                    | nothing | **0**              |

  |                    | Subject         | BehaviorSubject        |
  | ------------------ | --------------- | ---------------------- |
  | Initial value      | ❌ Not required | ✅ Required            |
  | Emits on subscribe | ❌ No           | ✅ Yes (current value) |
  | `.value`           | ❌ No           | ✅ Yes                 |
  | Use case           | Events          | Shared state           |

- **The value arrives during `subscribe()`**, before the next line runs. Handy, and the reason it suits state: there is never a moment with "no value yet".
- ⚠️ **`new BehaviorSubject()`** without a value fails the build with [TS2554](/errors/ts2554). Use `null` or `[]` when there's no real default.
- ⚠️ **Use `.value` inside the [[service|service]], not everywhere.** Components that read `.value` once won't see later changes. Subscribe (or use the [[async-pipe|`async` pipe]]) instead.
- **BehaviorSubject vs [[signal|signal]]:**

  | Aspect           | BehaviorSubject                  | Signal                  |
  | ---------------- | -------------------------------- | ----------------------- |
  | Source           | RxJS                             | Angular core            |
  | Read value       | `.subscribe()` or `.value`       | Call it: `count()`      |
  | Cleanup          | Unsubscribe                      | ❌ Not needed           |
  | Change detection | Needs the `async` pipe           | Automatic, fine-grained |
  | Operators        | ✅ `map`, `filter`, `switchMap`… | ❌ (use `computed()`)   |
  | Best for         | Async streams, events over time  | Local and shared state  |

  Both are compared side by side in [A store with a Subject](/rxjs-subjects/subject-store).

## Say it like this

"A Subject doesn't have an initial value and doesn't emit anything to a late subscriber until the next .next() call. A BehaviorSubject requires an initial value and always emits its current value immediately when someone subscribes, and I can read it any time with .value. That's why it's used for shared state, like a data store, while Subject is used for one-off events. Two details I measured: after complete, a late subscriber gets only the complete notification, no value, even though .value still returns it; and after an error, reading .value throws. In new code I'd often use a signal for simple state, and keep BehaviorSubject where I need RxJS operators."
