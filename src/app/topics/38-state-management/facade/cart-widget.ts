import { Component, inject } from '@angular/core';
import { CATALOG, money } from '../_shared/catalog';
import { CartFacade, NgrxCartFacade, SignalCartFacade } from './cart-facade';
import { CartSignalStore } from '../ngrx-signal-store/cart.store';

/** The component only knows CartFacade. It has no idea which store is behind it. */
@Component({
  selector: 'app-cart-widget',
  template: `
    <div class="row">
      @for (product of products; track product.id) {
        <button type="button" class="btn-ghost" (click)="cart.add(product)">
          Add {{ product.name }}
        </button>
      }
      <button type="button" class="btn-ghost" (click)="cart.clear()">Clear</button>
    </div>
    <p class="line" data-testid="summary">{{ cart.count() }} items · {{ money(cart.total()) }}</p>
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class CartWidget {
  protected readonly cart = inject(CartFacade);
  protected readonly products = CATALOG;
  protected readonly money = money;
}

// THE SAME WIDGET, two different stores behind it

@Component({
  selector: 'app-ngrx-cart',
  imports: [CartWidget],
  providers: [{ provide: CartFacade, useClass: NgrxCartFacade }],
  template: '<app-cart-widget />',
})
export class NgrxCart {}

@Component({
  selector: 'app-signal-cart',
  imports: [CartWidget],
  providers: [CartSignalStore, { provide: CartFacade, useClass: SignalCartFacade }],
  template: '<app-cart-widget />',
})
export class SignalCart {}
