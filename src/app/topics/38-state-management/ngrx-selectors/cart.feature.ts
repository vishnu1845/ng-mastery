import { createFeature, createSelector } from '@ngrx/store';
import { countOf, totalOf } from '../_shared/catalog';
import { cartReducer } from '../ngrx-actions-reducers/cart.reducer';

/**
 * createFeature builds a selector for every key of the state
 * (selectCartState, selectLines, selectCoupon), plus the extra ones below.
 */
export const cartFeature = createFeature({
  name: 'cart',
  reducer: cartReducer,
  extraSelectors: ({ selectLines, selectCoupon }) => {
    const selectCount = createSelector(selectLines, countOf);
    const selectSubtotal = createSelector(selectLines, totalOf);
    // SAVE10 takes 10% off
    const selectTotal = createSelector(selectSubtotal, selectCoupon, (subtotal, coupon) =>
      coupon === 'SAVE10' ? Math.round(subtotal * 0.9) : subtotal,
    );
    return { selectCount, selectSubtotal, selectTotal };
  },
});

export const { selectLines, selectCoupon, selectCount, selectSubtotal, selectTotal } = cartFeature;
