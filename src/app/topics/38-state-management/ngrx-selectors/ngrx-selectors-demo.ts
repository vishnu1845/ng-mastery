import { Component, inject } from '@angular/core';
import { createSelector, provideStore, Store } from '@ngrx/store';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CATALOG, CartLine, KEYBOARD, money, MOUSE, totalOf } from '../_shared/catalog';
import { inStoreApp } from '../_shared/store-app';
import { CartActions } from '../ngrx-actions-reducers/cart.actions';
import { cartFeature, selectCount, selectLines, selectTotal } from './cart.feature';

/** A store with the cart feature. */
const withCart = [provideStore({ [cartFeature.name]: cartFeature.reducer })];

/** Selectors, measured. The live demo uses the store this lesson's route provides. */
@Component({
  imports: [CaseList],
  selector: 'app-ngrx-selectors-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './ngrx-selectors-demo.html',
})
export default class NgrxSelectorsDemo {
  private readonly store = inject(Store);

  // LIVE: three selectors as signals
  protected readonly lines = this.store.selectSignal(selectLines);
  protected readonly count = this.store.selectSignal(selectCount);
  protected readonly total = this.store.selectSignal(selectTotal);
  protected readonly coupon = this.store.selectSignal(cartFeature.selectCoupon);
  protected readonly products = CATALOG;
  protected readonly money = money;

  protected add(index: number): void {
    this.store.dispatch(CartActions.addItem({ product: CATALOG[index] }));
  }

  protected toggleCoupon(): void {
    this.store.dispatch(CartActions.applyCoupon({ coupon: this.coupon() ? '' : 'SAVE10' }));
  }

  protected readonly cases: Case[] = [
    {
      code: "createFeature({ name: 'cart', reducer: cartReducer, extraSelectors }): which selectors do we get?",
      run: () =>
        Object.keys(cartFeature)
          .filter((key) => key.startsWith('select'))
          .join(', '),
    },
    {
      code: 'createSelector(selectLines, lines => total): call it 5 times on the same state, then on a state with a new coupon',
      run: () =>
        inStoreApp(withCart, (app) => {
          let runs = 0;
          const selectSum = createSelector(selectLines, (lines: CartLine[]) => {
            runs++;
            return totalOf(lines);
          });
          const store = app.get(Store);
          const sum = store.selectSignal(selectSum);
          store.dispatch(CartActions.addItem({ product: KEYBOARD }));
          for (let i = 0; i < 5; i++) sum();
          const first = runs;
          store.dispatch(CartActions.applyCoupon({ coupon: 'SAVE10' }));
          sum();
          return `5 reads: the projector ran ${first} time · new coupon, same lines: ${runs - first} more runs`;
        }),
    },
    {
      code: 'store.select(selectCount).subscribe(): add(Keyboard), applyCoupon("A"), applyCoupon("B"), add(Mouse)',
      run: () =>
        inStoreApp(withCart, (app) => {
          const store = app.get(Store);
          const seen: number[] = [];
          const sub = store.select(selectCount).subscribe((count) => seen.push(count));
          store.dispatch(CartActions.addItem({ product: KEYBOARD }));
          store.dispatch(CartActions.applyCoupon({ coupon: 'A' }));
          store.dispatch(CartActions.applyCoupon({ coupon: 'B' }));
          store.dispatch(CartActions.addItem({ product: MOUSE }));
          sub.unsubscribe();
          return `5 states (with the first) · select emitted ${seen.length} times: [${seen.join(', ')}]`;
        }),
    },
    {
      code: 'total = store.selectSignal(selectTotal): add(Keyboard) ×2, applyCoupon("SAVE10")',
      run: () =>
        inStoreApp(withCart, (app) => {
          const store = app.get(Store);
          const total = store.selectSignal(selectTotal);
          store.dispatch(CartActions.addItem({ product: KEYBOARD }));
          store.dispatch(CartActions.addItem({ product: KEYBOARD }));
          const before = money(total());
          store.dispatch(CartActions.applyCoupon({ coupon: 'SAVE10' }));
          return `total() ${before} → ${money(total())} (a signal: no subscribe, no async pipe)`;
        }),
    },
    {
      code: 'selectTotal.projector(9800, "SAVE10"): test a selector without a store',
      run: () => `${money(selectTotal.projector(9800, 'SAVE10'))}`,
    },
  ];
}
