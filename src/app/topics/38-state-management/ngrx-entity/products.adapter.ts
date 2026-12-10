import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createActionGroup, createFeature, createReducer, on, props } from '@ngrx/store';
import { Product } from '../_shared/catalog';

export interface CatalogState extends EntityState<Product> {
  selectedId: number | null;
}

/** The adapter knows how to add, update and remove items in an { ids, entities } table. */
export const adapter = createEntityAdapter<Product>({
  // ids stay sorted by name, so the list needs no sort on every read
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const CatalogActions = createActionGroup({
  source: 'Catalog',
  events: {
    'Add Product': props<{ product: Product }>(),
    'Upsert Product': props<{ product: Product }>(),
    'Change Price': props<{ id: number; price: number }>(),
    'Remove Product': props<{ id: number }>(),
  },
});

export const catalogFeature = createFeature({
  name: 'catalog',
  reducer: createReducer(
    adapter.getInitialState<CatalogState>({ selectedId: null }),
    on(CatalogActions.addProduct, (state, { product }) => adapter.addOne(product, state)),
    on(CatalogActions.upsertProduct, (state, { product }) => adapter.upsertOne(product, state)),
    on(CatalogActions.changePrice, (state, { id, price }) =>
      adapter.updateOne({ id, changes: { price } }, state),
    ),
    on(CatalogActions.removeProduct, (state, { id }) => adapter.removeOne(id, state)),
  ),
  // selectAll, selectTotal, … built by the adapter from the feature state
  extraSelectors: ({ selectCatalogState }) => adapter.getSelectors(selectCatalogState),
});
