import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CATALOG, money } from '../_shared/catalog';
import { RxCartStore } from './rx-cart-store';

// THE SAME THREE COMPONENTS, reading observables with the async pipe

@Component({
  selector: 'app-rx-product-list',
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
export class RxProductList {
  protected readonly cart = inject(RxCartStore);
  protected readonly products = CATALOG;
  protected readonly money = money;
}

@Component({
  selector: 'app-rx-cart-badge',
  imports: [AsyncPipe],
  template: `<p class="line">
    🛒
    <span data-testid="badge"
      >{{ cart.count$ | async }} items · {{ money((cart.total$ | async) ?? 0) }}</span
    >
  </p>`,
  styleUrl: '../_shared/state-lesson.scss',
})
export class RxCartBadge {
  protected readonly cart = inject(RxCartStore);
  protected readonly money = money;
}

@Component({
  selector: 'app-rx-cart-panel',
  imports: [AsyncPipe],
  template: `
    @for (line of cart.items$ | async; track line.id) {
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
export class RxCartPanel {
  protected readonly cart = inject(RxCartStore);
}
