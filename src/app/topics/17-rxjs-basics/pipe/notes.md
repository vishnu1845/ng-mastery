## Definition

**`pipe()`** chains **[[operator|operators]]** onto an [[observable|Observable]]. A **pipeable operator** like `map` or `filter` is a function that takes an Observable and returns a **new** Observable. The source is never changed, and nothing runs until someone subscribes.

## Example

```ts
import { filter, map, of, take } from 'rxjs';

const numbers$ = of(1, 2, 3, 4, 5, 6, 7, 8);

const result$ = numbers$.pipe(
  filter((n) => n % 2 === 0), // 2, 4, 6, 8
  map((n) => n * 10), // 20, 40, 60, 80
  take(2), // 20, 40, then complete
);

result$.subscribe((value) => console.log(value)); // 20, 40
```

## Key points

- **Measured in the demo**, the values after each step:

  | Pipe                        | Output          |
  | --------------------------- | --------------- |
  | `numbers$`                  | 1 2 3 4 5 6 7 8 |
  | `filter` (even)             | 2 4 6 8         |
  | `filter`, `map` (×10)       | 20 40 60 80     |
  | `filter`, `map`, `take(2)`  | 20 40           |
  | `map`, `take(2)`, no filter | 10 20           |

- **Order matters:** each operator only sees what the one before it let through.
- **Lazy, measured:** after `numbers$.pipe(filter(…))` the filter function had run **0** times. After `subscribe()`, **8** times.
- **A new Observable each time:** `even$ === numbers$` was **false**. `pipe()` never changes the source, so the same `numbers$` can feed many different chains.
- **An operator is just a function:** `map(fn)` returns a function, and `map(fn)(source$)` gives the same result as `source$.pipe(map(fn))`. That's why writing our own operator is easy (topic 19).
- **Two kinds of operators:** creation operators (`of`, `from`, `interval`) make an Observable. Pipeable operators (`map`, `filter`, `switchMap`) go inside `pipe()`.
- **Imports:** since RxJS 7.2 everything comes from `'rxjs'`. `'rxjs/operators'` still works (same functions), and old code uses it. 🕰 Before RxJS 6, operators were chained as methods: `source$.map(…).filter(…)`.
- **The `$` suffix** names an Observable: `numbers$`, `even$`, `user$`.

## Say it like this

"pipe is how we chain operators onto an Observable. A pipeable operator like map or filter is just a function that takes an Observable and returns a new one, so pipe passes the stream through each operator in order, and each one only sees what the previous one let through. The source is never changed: in my demo, the piped Observable wasn't the same object as the source. And it's lazy: building the pipe ran the filter zero times, subscribing ran it eight times. We name Observables with a dollar suffix, like user$, so it's clear which variables are streams."
