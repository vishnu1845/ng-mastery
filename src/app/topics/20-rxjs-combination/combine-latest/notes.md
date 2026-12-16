## Definition

**`combineLatest`** emits the **latest value from each observable whenever any of them emits** (after all have emitted at least once). Used when you need a live combination of multiple sources, like filters plus a search term.

## Example

```ts
import { combineLatest, map, startWith } from 'rxjs';

readonly products$ = combineLatest({
  category: this.category.valueChanges.pipe(startWith(this.category.value)),
  sort: this.sort.valueChanges.pipe(startWith(this.sort.value)),
  search: this.search.valueChanges.pipe(startWith(this.search.value)),
}).pipe(map(({ category, sort, search }) => filterAndSort(PRODUCTS, category, sort, search)));
```

## Key points

- **Measured in the demo**, `a$` every 400 ms (a1 to a4), `b$` every 700 ms (b1 to b3):

  `combineLatest([a$, b$])` → a1,b1 (at 700 ms, the first moment both had a value) → a2,b1 → a3,b1 → a3,b2 → a4,b2 → a4,b3 → complete

  **a1 alone was never emitted**: it waited for b$'s first value. Then every new value from either side gives a new pair.

- **The filter, measured:** opening the page gave **1** emission (all 6 products, low to high). Picking "Books" and "High to low" made it **3**, typing "rx" in search made it **4**, each with the latest of all three filters.
- ⚠️ **One source that never emits blocks it forever.** `combineLatest([a$, NEVER])`: nothing after 1000 ms. Give such sources a starting value with `startWith` (with `NEVER.pipe(startWith('b0'))` it emitted a1,b0 and a2,b0). That's why every `valueChanges` above has `startWith`.
- ⚠️ **The glitch.** Each source triggers its own emission, even when they change "together". Measured:

  | Code                                                          | Emitted              |
  | ------------------------------------------------------------- | -------------------- |
  | `combineLatest([x, y])`, then `x.next(2)`, `y.next(20)`       | 1+10, **2+10**, 2+20 |
  | `combineLatest([x, x.pipe(map((v) => v * 10))])`, `x.next(2)` | 1+10, **2+10**, 2+20 |

  In the second one, **2+10 never existed** (10 is 1 × 10): a short-lived wrong combination. Signals' [[computed|`computed()`]] doesn't do this; it's glitch-free. Use `debounceTime(0)` or `auditTime(0)` if the in-between value causes trouble.

- **Completes when all sources complete.** A source that completes early keeps its last value in the combinations.
- **The object form** (`combineLatest({ ... })`, RxJS 7) gives named values instead of an array.

## Say it like this

**Q: What does combineLatest do?**

"combineLatest emits the latest value of every source whenever any of them emits, but only after each has emitted at least once. It's great for live filters, like a product list depending on category, sort and search. If one source never emits, nothing comes out, so I put startWith on form valueChanges."
