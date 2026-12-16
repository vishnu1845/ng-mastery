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

**Q: What does distinctUntilChanged do?**

"distinctUntilChanged emits a value only when it differs from the previous one, so it skips repeats in a row. Objects are compared by reference, so two objects with the same data still count as different. For objects I pass a compare function or use distinctUntilKeyChanged. I often pair it with debounceTime in a search box."
