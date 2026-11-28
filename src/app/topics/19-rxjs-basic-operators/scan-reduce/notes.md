## Definition

**`scan`** keeps a running result (an **accumulator**) and emits it **after every value**, like a live total. **`reduce`** works the same way but emits **only once**, the final result, when the source **completes**. Same as `Array.reduce`, which also gives one result at the end.

## Example

```ts
import { reduce, scan } from 'rxjs';

// A LIVE CART: every "add" updates the total
const cart$ = adds$.pipe(
  scan((cart, item) => ({ count: cart.count + 1, total: cart.total + item.price }), {
    count: 0,
    total: 0,
  }),
);

// THE FINAL BILL: only when adds$ completes
const bill$ = adds$.pipe(reduce(addToCart, { count: 0, total: 0 }));
```

## Key points

- **Measured in the demo**, `numbers$` emits 1 to 5:

  | Operator                             | Output             |
  | ------------------------------------ | ------------------ |
  | `scan((total, n) => total + n, 0)`   | 1 3 6 10 15        |
  | `reduce((total, n) => total + n, 0)` | **15**, at the end |
  | `scan((count) => count + 1, 0)`      | 1 2 3 4 5          |

- **The cart, measured:** after adding a Book (₹250) and a Pen (₹40), `cart$` (scan) showed **2 items, ₹290** while `bill$` (reduce) showed **nothing yet**. Only after `complete()` did `bill$` emit 2 items, ₹290.
- ⚠️ **`reduce` on a stream that never completes never emits.** Clicks, [[subject|Subjects]], `interval`: use `scan`.
- **Always give a seed** (the second argument). Without one, the first value becomes the starting accumulator, and with no values at all, `reduce` emits nothing.
- **`scan` is a tiny state machine:** "the state so far + one event → the new state". That's exactly what a reducer in NgRx does (topic 38), and how undo history, counters and running totals are built.
- **Return a new object** from the accumulator, as in a store: don't mutate the previous one.

## Say it like this

"scan and reduce both keep an accumulator, like Array.reduce. The difference is when they emit: scan emits the running result after every value, so it's a live total, while reduce emits only once, the final result, when the source completes. In my demo, a cart built with scan updated on every click, and the one built with reduce showed nothing until I completed the stream. So on anything that never completes, like clicks or a Subject, reduce never emits and scan is the right choice. scan is basically a little reducer: the state so far plus one event gives the new state."
