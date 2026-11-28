## Definition

A **custom [[operator|operator]]** is a function that **returns an operator**: a function that takes the source [[observable|Observable]] and returns a new one. Usually we build it from existing operators with `pipe()`; when nothing fits, we write it from scratch with `new Observable`.

## Example

```ts
import {
  distinctUntilChanged,
  filter,
  map,
  MonoTypeOperatorFunction,
  Observable,
  OperatorFunction,
  pipe,
} from 'rxjs';

// 1. AN EXISTING OPERATOR WITH A NAME (and a better type)
export function filterNil<T>(): OperatorFunction<T | null | undefined, T> {
  return filter((value): value is T => value != null);
}

// 2. SEVERAL OPERATORS IN ONE: the pipe() FUNCTION
export function searchTerm(minLength = 2): MonoTypeOperatorFunction<string> {
  return pipe(
    map((text) => text.trim().toLowerCase()),
    filter((text) => text.length >= minLength),
    distinctUntilChanged(),
  );
}

// 3. FROM SCRATCH
export function multiplyBy(factor: number): MonoTypeOperatorFunction<number> {
  return (source) =>
    new Observable<number>((subscriber) =>
      source.subscribe({
        next: (value) => subscriber.next(value * factor),
        error: (error) => subscriber.error(error),
        complete: () => subscriber.complete(),
      }),
    ); // ← returns the inner subscription
}

// USING THEM: like any built-in operator
term$.pipe(
  searchTerm(2),
  switchMap((term) => this.api.search(term)),
);
```

## Key points

- **Measured in the demo:**

  | Pipe                          | Input                                     | Output                                                 |
  | ----------------------------- | ----------------------------------------- | ------------------------------------------------------ |
  | `filterNil()`                 | 3 null 4 undefined 5                      | 3 4 5                                                  |
  | `filterNil(), multiplyBy(10)` | 3 null 4 undefined 5                      | 30 40 50                                               |
  | `searchTerm(2)`               | ' A', 'An', 'ang ', 'ANG', 'angu', 'Angu' | an ang angu                                            |
  | `filterNil(), debug('n')`     | 3 null 4 undefined 5                      | 3 4 5, and the log `[n] 3, [n] 4, [n] 5, [n] complete` |

- ⚠️ **Return the inner subscription.** Measured: subscribe, then unsubscribe at once:

  | Operator                                         | Source teardown ran                                                 |
  | ------------------------------------------------ | ------------------------------------------------------------------- |
  | `multiplyBy(10)` (returns `source.subscribe(…)`) | **true**                                                            |
  | `multiplyByLeaky(10)` (doesn't return it)        | **false**: the source keeps running, a [[memory-leak\|memory leak]] |

- **`pipe()` the function vs `.pipe()` the method:** `obs$.pipe(a, b)` applies operators to one Observable; `pipe(a, b)` (imported from `'rxjs'`) combines operators into a new reusable one, with no source yet.
- **The types:** `OperatorFunction<In, Out>` when the type changes, `MonoTypeOperatorFunction<T>` when it stays the same.
- **Pass all three on** in a from-scratch operator: `next`, `error` and `complete`. Forgetting `error` or `complete` makes the stream hang or swallow failures.
- **Good candidates** for your own operators: `filterNil()`, `searchTerm()`, `debug(label)`, a `retryWithBackoff()` (topic 22), `mapToErrorMessage()`: anything the team writes the same way in many places.

## Say it like this

"A custom operator is just a function that returns an operator, and an operator is a function that takes an Observable and returns a new one. Most of the time I build it from existing operators: either one operator with a better name and type, like filterNil, or several combined with the pipe function, like a searchTerm operator that trims, filters short terms and removes repeats. When nothing fits, I write it from scratch: return a function that takes the source and returns a new Observable, which subscribes to the source and passes next, error and complete on. The important detail is to return the inner subscription; in my demo, the version that didn't return it never stopped its source after unsubscribe, which is a leak."
