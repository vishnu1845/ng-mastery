import { Component, inject } from '@angular/core';
import { CATALOG, money } from '../_shared/catalog';
import { CartStore } from './cart-store';

// THREE COMPONENTS that never talk to each other: they all inject the same CartStore

@Component({
  selector: 'app-product-list',
  template: `
    <ul class="log">
      @for (product of products; track product.id) {
        <li class="row">
          {{ product.name }} · {{ money(product.price) }}
          <button type="button" class="btn-ghost" (click)="cart.add(product)">
            Add {{ product.name }}
          </button>
        </li>
      }
    </ul>
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class ProductList {
  protected readonly cart = inject(CartStore);
  protected readonly products = CATALOG;
  protected readonly money = money;
}

@Component({
  selector: 'app-cart-badge',
  template: `<p class="line">
    🛒 <span data-testid="badge">{{ cart.count() }} items · {{ money(cart.total()) }}</span>
  </p>`,
  styleUrl: '../_shared/state-lesson.scss',
})
export class CartBadge {
  protected readonly cart = inject(CartStore);
  protected readonly money = money;
}

@Component({
  selector: 'app-cart-panel',
  template: `
    @for (line of cart.items(); track line.id) {
      <p class="row line">
        {{ line.quantity }} × {{ line.name }}
        <button type="button" class="btn-ghost" (click)="cart.remove(line.id)">Remove</button>
      </p>
    } @empty {
      <p class="line muted">The cart is empty.</p>
    }
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class CartPanel {
  protected readonly cart = inject(CartStore);
}
