import { createReducer, on } from '@ngrx/store';
import { addTo, CartLine } from '../_shared/catalog';
import { CartActions } from './cart.actions';

export interface CartState {
  lines: CartLine[];
  coupon: string | null;
}

export const initialCartState: CartState = { lines: [], coupon: null };

/** (state, action) => new state. Pure: no HTTP, no Date.now(), never changes the old state. */
export const cartReducer = createReducer(
  initialCartState,
  on(CartActions.addItem, (state, { product }) => ({
    ...state,
    lines: addTo(state.lines, product),
  })),
  on(CartActions.removeItem, (state, { id }) => ({
    ...state,
    lines: state.lines.filter((line) => line.id !== id),
  })),
  on(CartActions.applyCoupon, (state, { coupon }) => ({ ...state, coupon })),
  on(CartActions.clear, () => initialCartState),
);
