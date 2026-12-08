## Definition

**`zip`** pairs values **by position**: the 1st value of each source together, then the 2nd of each, and so on. It waits until every source has a value at that position, and completes as soon as one source has nothing left to pair.

## Example

```ts
import { interval, of, zip } from 'rxjs';

zip([of(1, 2, 3), of('a', 'b')]); // [1,'a'], [2,'b'], complete

// SPACE VALUES OUT: one name every 500 ms
zip([of('Naruto', 'Goku', 'Mikasa'), interval(500)]).pipe(map(([name]) => name));
```

## Key points

- **Measured in the demo**, `a$` every 300 ms (a1 to a4), `b$` every 700 ms (b1 to b3):

  | Operator                  | Output                                                  |
  | ------------------------- | ------------------------------------------------------- |
  | `zip([a$, b$])`           | a1,b1 (700 ms) → a2,b2 (1400) → a3,b3 (2100) → complete |
  | `combineLatest([a$, b$])` | a2,b1 → a3,b1 → a4,b1 → a4,b2 → a4,b3                   |

  `zip` waits for its partner: a2 came at 600 ms but was only paired at 1400, with b2. **a4 was never used**: b$ ran out.

- **Spacing values out, measured:** three names sent at once, zipped with `interval(500)`, came out at 501, 1001 and 1501 ms.
- `zip([of(1, 2, 3), of('a', 'b')])` gave `[1,"a"]`, `[2,"b"]`, then complete: **the shorter source decides** when it ends.
- ⚠️ **zip buffers.** Values from the faster source wait in memory until their partner arrives. If one source is much faster and never stops, that buffer grows forever.
- **zip vs [[combine-latest|combineLatest]]:** zip uses each value **once**, by position. combineLatest reuses the latest value **again and again**.
- **Rare in Angular apps.** Requests that belong together are usually `forkJoin`, and live values are `combineLatest`.

## Say it like this

"zip pairs values by position: the first value of each source together, then the second of each, and so on, so it waits until every source has a value at that index. It completes when one of them runs out: in my demo a$ had four values and b$ three, so the fourth value of a$ was never used. The difference from combineLatest is that zip uses each value once, while combineLatest keeps reusing the latest one. One thing to watch is that zip buffers the faster source while it waits, which can grow without limit. A nice use is spacing values out, by zipping them with an interval."
