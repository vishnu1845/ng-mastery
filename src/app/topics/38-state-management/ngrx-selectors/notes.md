## Definition

A **selector** is a function that reads one piece of the store state: `selectLines`, `selectCount`, `selectTotal`. **`createSelector`** builds selectors from other selectors plus a **projector** function, and memoizes them: when the inputs are the same objects as last time, it returns the last result without running the projector. **`createFeature`** creates a selector for every key of a feature state for you. Components read selectors with **`store.selectSignal()`** (a [[signal|signal]]) or `store.select()` (an observable).

## Example

```ts
export const cartFeature = createFeature({
  name: 'cart',
  reducer: cartReducer,
  extraSelectors: ({ selectLines, selectCoupon }) => {
    const selectSubtotal = createSelector(selectLines, totalOf);
    const selectTotal = createSelector(selectSubtotal, selectCoupon, (subtotal, coupon) =>
      coupon === 'SAVE10' ? Math.round(subtotal * 0.9) : subtotal,
    );
    return { selectSubtotal, selectTotal };
  },
});

// a component
readonly total = inject(Store).selectSignal(cartFeature.selectTotal);
```

## Key points

- **Measured in the demo:**

  | What                                                                    | Result                                                                                 |
  | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
  | `createFeature({ name: 'cart', reducer, extraSelectors })`              | selectCartState, selectLines, selectCoupon, + selectCount, selectSubtotal, selectTotal |
  | A projector over `selectLines`: 5 reads, then a new coupon (same lines) | **ran 1 time** for 5 reads · **0 more runs** after the coupon change                   |
  | `store.select(selectCount)`: 4 dispatches, 2 of them change the count   | 5 states · select emitted **3 times**: [0, 1, 2]                                       |
  | `selectSignal(selectTotal)`: 2 × Keyboard, then `SAVE10`                | `total()` $98.00 → $88.20                                                              |
  | `selectTotal.projector(9800, 'SAVE10')`, no store                       | $88.20                                                                                 |

- **Memoization is by reference:** the projector runs again only when an input selector returns a different object. That is why [[reducer|reducers]] must create new objects only for the parts that changed (measured: a coupon change didn't recompute the lines total).
- **`select()` emits only on change** (it uses `distinctUntilChanged`), and `selectSignal()` is a signal that changes only when the result changes.
- **`createFeature`** saves writing `createFeatureSelector` and one selector per key. Add derived ones in `extraSelectors`.
- **Test a selector without a store** with `selector.projector(...)` (measured).
- **Keep derived data in selectors, not in the state:** store the lines, compute the count and total. Then they can never disagree.
- Each selector keeps only the **last** result. A selector with a parameter needs a factory function that makes one selector per value.

## Say it like this

"Selectors are how components read the NgRx store. I build them with createSelector, from smaller selectors plus a projector, and createFeature generates one for every key of the state. They are memoized by reference: if the inputs are the same objects, the projector doesn't run. In my demo, the total projector ran once for five reads and not at all after a coupon change, store.select emitted three times for five states, and I tested selectTotal with its projector function without any store."
