import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Product } from '../_shared/catalog';

/**
 * Everything that can happen to the cart, as events.
 * 'Add Item' becomes CartActions.addItem, with the type '[Cart] Add Item'.
 */
export const CartActions = createActionGroup({
  source: 'Cart',
  events: {
    'Add Item': props<{ product: Product }>(),
    'Remove Item': props<{ id: number }>(),
    'Apply Coupon': props<{ coupon: string }>(),
    Clear: emptyProps(),
  },
});
