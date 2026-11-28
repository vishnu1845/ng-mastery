## Definition

**`distinctUntilChanged`** emits a value only when it is **different from the previous one**. It skips repeated values. Often paired with `debounceTime` in search.

## Example

```ts
import { distinctUntilChanged, distinctUntilKeyChanged } from 'rxjs';

of('a', 'a', 'b', 'b', 'a').pipe(distinctUntilChanged()); // a, b, a

// OBJECTS: say what "the same" means
user$.pipe(distinctUntilChanged((a, b) => a.id === b.id));
user$.pipe(distinctUntilKeyChanged('id')); // the same, shorter
```

## Key points

- **Measured in the demo**, `letters$` emits a a b b a c c a:

  | Operator                 | Output    |
  | ------------------------ | --------- |
  | `distinctUntilChanged()` | a b a c a |
  | `distinct()`             | a b c     |

  `distinctUntilChanged` only compares with the **previous** value, so `a` comes back after `b`. `distinct` remembers **every** value it has seen, so each one passes once, ever.

- ⚠️ **Objects are compared with `===`**, by reference. Measured: users #1 #1 #2 #2 #1, each a **new** object:

  | Operator                                        | Output                           |
  | ----------------------------------------------- | -------------------------------- |
  | `distinctUntilChanged()`                        | #1 #1 #2 #2 #1 (nothing skipped) |
  | `distinctUntilChanged((a, b) => a.id === b.id)` | #1 #2 #1                         |
  | `distinctUntilKeyChanged('id')`                 | #1 #2 #1                         |

  HTTP responses and form values are new objects every time, so pass a comparison or a key.

- ⚠️ **`distinct()` keeps every value in memory.** On a long-running stream that grows forever. Prefer `distinctUntilChanged`, or `distinct(keyFn, flushes$)` to clear it.
- **Typical uses:** a search term (don't search "ang" twice in a row), a selector in a store (only update when the slice changes, see [A store with a Subject](/rxjs-subjects/subject-store)), route params.

## Say it like this

"distinctUntilChanged emits a value only when it's different from the previous one, so it skips repeats in a row; a value can come back later after something else. distinct is stricter: it remembers every value ever seen, which also means it keeps growing in memory. The trap is objects: they're compared by reference, so two objects with the same data still count as different, and nothing gets skipped. For objects I pass a comparison function, or use distinctUntilKeyChanged with a key like id. It's usually paired with debounceTime in a search box."
