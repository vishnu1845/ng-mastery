## Definition

**@ngrx/entity** stores a collection as a small table: an **`ids`** array (the order) and an **`entities`** object (each item by its id). An **entity adapter** made with **`createEntityAdapter()`** gives [[reducer|reducers]] ready-made, [[immutability|immutable]] updates: `addOne`, `addMany`, `setAll`, `upsertOne`, `updateOne`, `removeOne`, and [[ngrx-selector|selectors]] from **`getSelectors()`**: `selectAll`, `selectEntities`, `selectIds`, `selectTotal`. Finding or updating one item is a lookup by key instead of a loop over an array.

## Example

```ts
export const adapter = createEntityAdapter<Product>({
  sortComparer: (a, b) => a.name.localeCompare(b.name), // ids stay sorted by name
});

const initialState = adapter.getInitialState({ selectedId: null as number | null });

export const catalogReducer = createReducer(
  initialState,
  on(CatalogActions.addProduct, (state, { product }) => adapter.addOne(product, state)),
  on(CatalogActions.changePrice, (state, { id, price }) =>
    adapter.updateOne({ id, changes: { price } }, state),
  ),
);

export const { selectAll, selectTotal } = adapter.getSelectors(selectCatalogState);
```

## Key points

- **Measured in the demo:**

  | What                                                                  | Result                                                               |
  | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
  | `adapter.getInitialState({ selectedId: null })`                       | `{"ids":[],"entities":{},"selectedId":null}`                         |
  | `addOne` Monitor (3), Keyboard (1), Mouse (2), `sortComparer` by name | ids: [1, 3, 2] (Keyboard, Monitor, Mouse) · entities keys: [1, 2, 3] |
  | `addOne` the same id again with a new name                            | name: "Keyboard" · total: 1 · **same state object**: ignored         |
  | `upsertOne` the same id with a new name                               | name: "Keyboard Pro" · total: 1                                      |
  | 3 products, then `updateOne({ id: 2, changes: { price } })`           | new objects: **Mouse only** · ids array reused: true                 |
  | `removeOne(3)`, then `selectAll` and `selectTotal`                    | [Keyboard, Mouse] · 2                                                |
  | `provideStoreDevtools({ maxAge: 25 })`, no browser extension          | extension: not installed · the store still works                     |
  | `provideStoreDevtools({ maxAge: 1 })`                                 | throws: Devtools 'maxAge' cannot be less than 2, got 1               |

- **`addOne` ignores an id that already exists** (measured: it even returns the same state object). Use `upsertOne` or `setOne` to replace, and `updateOne` to change some fields.
- **Updates touch only what changed:** `updateOne` made one new product object and kept the `ids` array (measured), so [[memoization|memoized]] selectors over other items don't rerun.
- **`sortComparer`** keeps `ids` sorted on every write, so `selectAll` needs no sort. Leave it out (`false`) for insertion order and faster writes.
- **Ids:** the adapter reads `id` by default; pass `selectId: (user) => user.uuid` for another key.
- **Extra state** (`selectedId`, `loading`, `filter`) sits next to `ids` and `entities` through `getInitialState({...})`.
- For [[signal-store|SignalStore]], `@ngrx/signals/entities` offers the same idea: `withEntities()` plus `addEntity`, `updateEntity`, `removeEntity` used with [[patch-state|`patchState`]].
- **Store DevTools:** `provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() })` connects the store to the Redux DevTools browser extension: every action, the state after it, and time travel (jump back to any action). Without the extension it does nothing and the store works as before (measured). `maxAge` (how many actions to keep) has no limit by default, and a value under 2 throws (measured).

## Say it like this

"For collections in NgRx I use an entity adapter. The state becomes an ids array plus an entities object keyed by id, and the adapter gives me immutable addOne, upsertOne, updateOne and removeOne, plus selectAll and selectTotal. Lookups by id are direct, and an optional sortComparer keeps the ids sorted. In my demo, adding a duplicate id was ignored and returned the same state, upsertOne replaced it, and updateOne on the mouse created only one new object while reusing the ids array."
