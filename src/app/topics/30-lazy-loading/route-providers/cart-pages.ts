import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from './cart-store';

/** cart: add items. */
@Component({
  selector: 'app-cart-items',
  imports: [RouterLink],
  template: `
    <h4 class="page-name">Cart · items</h4>
    <p class="mono store">CartStore #{{ cart.instance }} · {{ cart.items().length }} items</p>
    <button type="button" class="btn-ghost add-item" (click)="cart.add('Phone Lite')">
      Add an item
    </button>
    <a routerLink="checkout">Go to checkout</a>
  `,
})
export class CartItems {
  protected readonly cart = inject(CartStore);
}

/** cart/checkout: the same store, so the same items. */
@Component({
  selector: 'app-cart-checkout',
  template: `
    <h4 class="page-name">Cart · checkout</h4>
    <p class="mono store">CartStore #{{ cart.instance }} · {{ cart.items().length }} items</p>
  `,
})
export class CartCheckout {
  protected readonly cart = inject(CartStore);
}
