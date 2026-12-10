import { createActionGroup, createFeature, createReducer, on, props } from '@ngrx/store';

export interface ApiProduct {
  id: number;
  name: string;
  price: number;
}

// ACTIONS: one to ask, one for each answer
export const ProductsActions = createActionGroup({
  source: 'Products',
  events: {
    Load: props<{ url: string }>(),
    'Load Success': props<{ products: ApiProduct[] }>(),
    'Load Failure': props<{ error: string }>(),
  },
});

// REDUCER: it only records what happened; the effect does the HTTP call
export const productsFeature = createFeature({
  name: 'products',
  reducer: createReducer(
    { products: [] as ApiProduct[], loading: false, error: null as string | null },
    on(ProductsActions.load, (state) => ({ ...state, loading: true, error: null })),
    on(ProductsActions.loadSuccess, (state, { products }) => ({
      ...state,
      products,
      loading: false,
    })),
    on(ProductsActions.loadFailure, (state, { error }) => ({ ...state, error, loading: false })),
  ),
});
