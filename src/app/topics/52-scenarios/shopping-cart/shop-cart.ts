import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { Product } from '@core/mock-api/mock-data';
import { CartStore } from './cart-store';

/** The shop: products from the API on the left, the cart on the right. */
@Component({
  selector: 'app-shop-cart',
  imports: [CurrencyPipe],
  template: `
    <div class="shop">
      <ul class="products">
        @for (product of products.value() ?? []; track product.id) {
          <li>
            <span class="name">{{ product.name }}</span>
            <span class="muted">{{ product.price | currency: 'INR' : 'symbol' : '1.0-0' }}</span>
            <button type="button" class="btn-ghost" (click)="cart.add(product)">Add</button>
          </li>
        } @empty {
          <li class="muted">{{ products.isLoading() ? 'Loading products…' : 'No products' }}</li>
        }
      </ul>
      <div class="cart" aria-live="polite">
        <h4>Cart ({{ cart.count() }})</h4>
        @if (cart.message()) {
          <p class="text-danger message">{{ cart.message() }}</p>
        }
        @for (line of cart.lines(); track line.id) {
          <div class="line">
            <span class="name">{{ line.name }}</span>
            <span class="row">
              <button
                type="button"
                class="icon-btn"
                [attr.aria-label]="'One less ' + line.name"
                (click)="cart.setQuantity(line.id, line.quantity - 1)"
              >
                −
              </button>
              <span class="mono">{{ line.quantity }}</span>
              <button
                type="button"
                class="icon-btn"
                [attr.aria-label]="'One more ' + line.name"
                (click)="cart.setQuantity(line.id, line.quantity + 1)"
              >
                +
              </button>
            </span>
          </div>
        } @empty {
          <p class="muted">Empty</p>
        }
        <dl class="readout totals">
          <dt>Subtotal</dt>
          <dd>{{ cart.subtotal() | currency: 'INR' : 'symbol' : '1.0-0' }}</dd>
          <dt>Discount</dt>
          <dd>{{ cart.discount() | currency: 'INR' : 'symbol' : '1.0-0' }}</dd>
          <dt>Total</dt>
          <dd>
            <strong>{{ cart.total() | currency: 'INR' : 'symbol' : '1.0-0' }}</strong>
          </dd>
        </dl>
      </div>
    </div>
  `,
  styles: `
    .shop {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      gap: var(--space-4);
    }
    .products {
      display: grid;
      gap: var(--space-1);
      max-height: 16rem;
      margin: 0;
      padding: 0;
      overflow: auto;
      list-style: none;
    }
    .products li,
    .line {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }
    .name {
      flex: 1;
      min-width: 7rem;
    }
    .cart {
      display: grid;
      align-content: start;
      gap: var(--space-2);
    }
    .cart h4 {
      margin: 0;
    }
  `,
})
export class ShopCart {
  protected readonly cart = inject(CartStore);
  protected readonly products = httpResource<Product[]>(() => 'api/products');
}
