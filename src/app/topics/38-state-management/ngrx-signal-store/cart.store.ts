import { HttpClient } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { debounceTime, pipe, switchMap, tap } from 'rxjs';
import { addTo, CartLine, countOf, Product, totalOf } from '../_shared/catalog';

interface ApiProduct {
  id: number;
  name: string;
  price: number;
}

interface CartState {
  lines: CartLine[];
  coupon: string | null;
  query: string;
  results: ApiProduct[];
}

const initialState: CartState = { lines: [], coupon: null, query: '', results: [] };

/** The cart as an NgRx SignalStore: state, computed values and methods in one place. */
export const CartSignalStore = signalStore(
  // STATE: every key becomes a read-only signal: store.lines(), store.coupon()
  withState(initialState),

  // COMPUTED: derived signals
  withComputed(({ lines, coupon }) => ({
    count: computed(() => countOf(lines())),
    total: computed(() =>
      coupon() === 'SAVE10' ? Math.round(totalOf(lines()) * 0.9) : totalOf(lines()),
    ),
  })),

  // METHODS: the only way to change the state (TypeScript allows patchState only in here)
  withMethods((store, http = inject(HttpClient)) => ({
    add(product: Product): void {
      patchState(store, (state) => ({ lines: addTo(state.lines, product) }));
    },
    applyCoupon(coupon: string | null): void {
      patchState(store, { coupon });
    },
    clear(): void {
      patchState(store, { lines: [], coupon: null });
    },
    setQuery(query: string): void {
      patchState(store, { query });
    },
    // rxMethod: an RxJS pipeline you can feed with a value, a signal or an observable
    search: rxMethod<string>(
      pipe(
        debounceTime(300),
        switchMap((query) => http.get<ApiProduct[]>(`api/products?page=1&limit=3&q=${query}`)),
        tap((results) => patchState(store, { results })),
      ),
    ),
  })),

  // HOOKS: run when the store is created and destroyed
  withHooks({
    onInit(store) {
      // re-runs the search every time the query signal changes
      store.search(store.query);
    },
  }),
);
