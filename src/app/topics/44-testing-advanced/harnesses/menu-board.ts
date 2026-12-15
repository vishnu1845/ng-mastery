import { Component, signal } from '@angular/core';
import { MenuItem, Order, OrderCard } from '../component-test/order-card';

/** Two cards and the last order: the page the harness tests drive. */
@Component({
  selector: 'app-menu-board',
  imports: [OrderCard],
  template: `
    @for (item of items; track item.name) {
      <app-order-card [item]="item" (ordered)="last.set($event)" />
    }
    <p class="last">Last order: {{ last()?.name ?? 'none' }}</p>
  `,
})
export class MenuBoard {
  readonly items: MenuItem[] = [
    { name: 'Ramen', price: 980 },
    { name: 'Gyoza', price: 450 },
  ];
  readonly last = signal<Order | null>(null);
}
