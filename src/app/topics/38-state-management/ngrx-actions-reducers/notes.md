## Definition

**NgRx Store** is the Redux pattern for Angular: one **store** holds the app state as a single tree of plain objects. Components never change it; they **dispatch actions**, plain objects like `{ type: '[Cart] Add Item', product }` that describe what happened. A **reducer** is a pure function `(state, action) => newState` that returns a new state for the actions it knows and the same state for the rest. The flow goes one way: [[component|component]] → action → reducer → new state → [[ngrx-selector|selectors]] → component.

## Example

```ts
export const CartActions = createActionGroup({
  source: 'Cart',
  events: {
    'Add Item': props<{ product: Product }>(), // CartActions.addItem, type '[Cart] Add Item'
    Clear: emptyProps(),
  },
});

export const cartReducer = createReducer(
  initialCartState,
  on(CartActions.addItem, (state, { product }) => ({
    ...state,
    lines: addTo(state.lines, product),
  })),
  on(CartActions.clear, () => initialCartState),
);

// app.config.ts
providers: [provideStore({ cart: cartReducer })];

// a component
this.store.dispatch(CartActions.addItem({ product }));
```

## Key points

- **Measured in the demo:**

  | What                                                           | Result                                                                                                                                  |
  | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
  | `CartActions.addItem({ product })`                             | a plain object with `type: "[Cart] Add Item"` · group: addItem, removeItem, applyCoupon, clear                                          |
  | `dispatch(addItem(Keyboard))`, read the state on the next line | already 1 line: the reducer runs **synchronously**                                                                                      |
  | `dispatch({ type: '[Chat] Send Message' })` (no `on()` for it) | the cart state is **the same object**                                                                                                   |
  | `dispatch(addItem(Mouse))`: state before vs after              | new object · the old state still has 0 lines                                                                                            |
  | Two reducers (`cart`, `user`), one `addItem`                   | both received it: **every reducer sees every action**                                                                                   |
  | `state.cart.lines.push(Mouse)` from outside                    | development: **TypeError: Cannot add property 1, object is not extensible** · production: no error, the store changed without an action |

- **`createActionGroup`** builds the action creators from event names: `'Add Item'` becomes `addItem` with the type `'[Cart] Add Item'`. The `[Source]` part tells you who dispatched it when you read a log.
- **Reducers must be pure:** no HTTP calls, no `Date.now()`, no changing the old state. Side effects go in [[ngrx-effect|effects]] (next lessons).
- **Unknown actions return the same state** (measured), so selectors and [[onpush|OnPush]] views see "nothing changed".
- **Runtime checks:** in development NgRx freezes the state and every action (`strictStateImmutability` and `strictActionImmutability` are on by default), so a mutation throws at once. In production they are off and the same bug goes silent (measured). Serializability checks are off by default.
- **`dispatch()` is synchronous** for reducers: the new state is there on the next line. Effects and the screen update after.
- **Cost:** more files per feature (actions, reducer, selectors, effects). The payoff is an action log, Redux DevTools time travel, and one strict data flow for big teams.

## Say it like this

"NgRx Store keeps the app state in one tree. Components dispatch actions, plain objects like Cart Add Item, and pure reducers turn the old state plus an action into a new state. Nothing else may change it. I build actions with createActionGroup and reducers with createReducer and on. In my demo, dispatch updated the state synchronously, an unknown action returned the very same object, every reducer received every action, and pushing into the state threw a TypeError in development but silently worked in production."
