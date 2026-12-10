import { inject, Injectable, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { CartLine, Product } from '../_shared/catalog';
import { CartActions } from '../ngrx-actions-reducers/cart.actions';
import { CartSignalStore } from '../ngrx-signal-store/cart.store';
import { cartFeature } from '../ngrx-selectors/cart.feature';

/**
 * THE FACADE: what components may know about the cart. Nothing about actions, reducers or stores.
 * An abstract class works as a DI token and as a type.
 */
export abstract class CartFacade {
  abstract readonly items: Signal<CartLine[]>;
  abstract readonly count: Signal<number>;
  abstract readonly total: Signal<number>;
  abstract add(product: Product): void;
  abstract clear(): void;
}

/** Behind the facade: NgRx Store (actions, reducer, selectors). */
@Injectable()
export class NgrxCartFacade implements CartFacade {
  private readonly store = inject(Store);
  readonly items = this.store.selectSignal(cartFeature.selectLines);
  readonly count = this.store.selectSignal(cartFeature.selectCount);
  readonly total = this.store.selectSignal(cartFeature.selectTotal);

  add(product: Product): void {
    this.store.dispatch(CartActions.addItem({ product }));
  }

  clear(): void {
    this.store.dispatch(CartActions.clear());
  }
}

/** Behind the facade: NgRx SignalStore. Same public shape. */
@Injectable()
export class SignalCartFacade implements CartFacade {
  private readonly store = inject(CartSignalStore);
  readonly items = this.store.lines;
  readonly count = this.store.count;
  readonly total = this.store.total;

  add(product: Product): void {
    this.store.add(product);
  }

  clear(): void {
    this.store.clear();
  }
}
