## Definition

**[[ngrx|NgRx]] SignalStore** (`@ngrx/signals`) builds a store [[service|service]] from small **features**: **`withState`** (every key becomes a [[signal|signal]]), **`withComputed`** (derived signals), **`withMethods`** (the only place that changes state, with **`patchState`**), **`withHooks`** (`onInit`, `onDestroy`), and **`rxMethod`** for RxJS pipelines such as a debounced search. It has no [[action|actions]] or [[reducer|reducers]]: it is the signal service store from lesson 2 with structure, typing and helpers added. `signalStore({ providedIn: 'root' }, ...)` makes one for the app; without `providedIn`, you list it in `providers`.

## Example

```ts
export const CartSignalStore = signalStore(
  withState({ lines: [] as CartLine[], coupon: null as string | null, query: '' }),
  withComputed(({ lines }) => ({
    count: computed(() => countOf(lines())),
  })),
  withMethods((store, http = inject(HttpClient)) => ({
    add(product: Product): void {
      patchState(store, (state) => ({ lines: addTo(state.lines, product) }));
    },
    search: rxMethod<string>(
      pipe(
        debounceTime(300),
        switchMap((q) => http.get<Product[]>(`api/products?q=${q}`)),
        tap((results) => patchState(store, { results })),
      ),
    ),
  })),
  withHooks({
    onInit(store) {
      store.search(store.query); // re-runs whenever the query signal changes
    },
  }),
);
```

## Key points

- **Measured in the demo:**

  | What                                                                | Result                                                                     |
  | ------------------------------------------------------------------- | -------------------------------------------------------------------------- |
  | `withState({ lines: [] })`: what is `store.lines`?                  | a function (a signal) · `'set' in store.lines` at runtime: **true**        |
  | 2 × Keyboard, Mouse, `applyCoupon('SAVE10')`                        | count 3 · total $123.00 → $110.70                                          |
  | `patchState(store, { coupon })`: is `lines` the same array?         | same lines array: true · `getState` keys: lines, coupon, query, results    |
  | `rxMethod` fed a signal: 3 quick `setQuery` calls, then wait 400 ms | **1 request**: `GET api/products?page=1&limit=3&q=phone` · 3 results       |
  | `patchState` from **outside** the store (type check skipped)        | it works: coupon() is now "HACK"                                           |
  | `(store.lines() as CartLine[]).push(Mouse)`                         | no error, in development too · lines has 2 items, but count() still says 1 |
  | `providers: [DraftStore]` on a component: 2 instances, destroy them | same store: false · hooks: onInit, onInit, onDestroy, onDestroy            |

- **`patchState` merges a partial state** and leaves the other keys as they were (measured: the lines array was not copied).
- **Protection is a [[typescript|TypeScript]] rule.** By default (`protectedState`) TypeScript allows `patchState` only inside the store's own features, and `store.lines` is typed as a read-only `Signal`. At runtime both still work (measured), so the rule only holds in typed code.
- **No freezing:** unlike NgRx Store, `@ngrx/signals` doesn't freeze the state, so a `push()` isn't caught even in development. The computed count stayed stale (measured).
- **`rxMethod`** takes a plain value, a signal or an observable. With a signal it reads the latest value when its internal effect runs, so three quick changes became one request (measured).
- **`withHooks`:** `onInit` runs when the store is created, `onDestroy` with its [[injector|injector]]. A [[component|component]]-level store gets its own hooks (measured).
- `@ngrx/signals/entities` (`withEntities`) and `withProps` / `signalStoreFeature` let you share pieces between stores.

## Say it like this

"SignalStore from NgRx builds a store service from features. withState turns each key into a signal, withComputed adds derived signals, withMethods holds the logic and changes state with patchState, rxMethod wraps RxJS pipelines, and withHooks runs onInit. There are no actions or reducers. In my demo, three quick search changes sent only one request, patchState kept the untouched lines array, and both protections, read-only signals and no patchState from outside, turned out to be TypeScript checks only, since the state isn't frozen at runtime."
