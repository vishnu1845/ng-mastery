import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Service,
  signal,
  viewChildren,
} from '@angular/core';
import { RenderCount } from '../../36-change-detection/_shared/render-count';
import { Order, OrderRow } from './order-row';

/** The state and the rules. Only the smart component talks to it. */
@Service({ autoProvided: false })
export class OrderBook {
  readonly orders = signal<Order[]>([
    { id: 1, guest: 'Naruto', dish: 'Miso ramen', status: 'cooking' },
    { id: 2, guest: 'Goku', dish: 'Tonkotsu ramen', status: 'cooking' },
    { id: 3, guest: 'Mikasa', dish: 'Shoyu ramen', status: 'cooking' },
  ]);

  /** The right way: a new array with a new object for the order that changed. */
  serve(id: number): void {
    this.orders.update((orders) =>
      orders.map((order) => (order.id === id ? { ...order, status: 'served' } : order)),
    );
  }

  /** The wrong way: changes the object the row already has. */
  serveInPlace(id: number): void {
    const order = this.orders().find((item) => item.id === id);
    if (order) order.status = 'served';
    this.orders.set([...this.orders()]);
  }
}

/**
 * A smart (container) component: gets the data from a service, decides what happens on events,
 * and hands plain values down to dumb rows.
 */
@Component({
  selector: 'app-orders-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [OrderRow],
  providers: [OrderBook],
  template: `
    <label class="row note">
      Kitchen note
      <input [value]="note()" (input)="note.set($any($event.target).value)" />
    </label>
    @for (order of book.orders(); track order.id) {
      <app-order-row [order]="order" (served)="serve($event)" />
    }
    <p class="line muted" data-testid="page-log">
      Page renders {{ renders.hit() }} · last event: {{ last() }}
    </p>
  `,
  styles: `
    .note {
      margin-bottom: var(--space-2);
    }
  `,
})
export class OrdersPage {
  readonly book = inject(OrderBook);
  readonly note = signal('');
  readonly last = signal('none');
  readonly rows = viewChildren(OrderRow);
  readonly renders = new RenderCount();

  protected serve(id: number): void {
    this.last.set(`served(${id})`);
    this.book.serve(id);
  }
}
