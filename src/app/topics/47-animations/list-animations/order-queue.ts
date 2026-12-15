import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

export interface Order {
  id: number;
  name: string;
  /** Its place among the orders added together: the stagger counts from 0 for every batch. */
  wave?: number;
}

const NAMES = ['Naruto', 'Goku', 'Mikasa', 'Sasuke', 'Kakashi', 'Zoro', 'Shikamaru', 'Alice'];

/** A ramen queue: new orders slide in (one after another), served ones fade out. */
@Component({
  selector: 'app-order-queue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <button type="button" (click)="add(1)">Add an order</button>
      <button type="button" (click)="add(3)">Add 3</button>
      <button type="button" (click)="serveFirst()">Serve the first</button>
      <button type="button" (click)="reverse()">Reverse</button>
    </div>
    <ul class="queue">
      @for (order of orders(); track order.id) {
        <li animate.enter="order-in" animate.leave="order-out" [style.--i]="order.wave ?? 0">
          #{{ order.id }} {{ order.name }}
        </li>
      } @empty {
        <li class="muted">No orders</li>
      }
    </ul>
  `,
  styles: `
    .queue {
      padding: 0;
      list-style: none;
      display: grid;
      gap: 4px;
    }

    li {
      padding: 4px 8px;
      border: 1px solid var(--border);
      border-radius: 6px;
    }

    /* each new row starts 60 ms after the one before it */
    .order-in {
      animation: order-in 300ms ease-out backwards;
      animation-delay: calc(var(--i, 0) * 60ms);
    }

    .order-out {
      animation: order-out 300ms ease-in forwards;
    }

    @keyframes order-in {
      from {
        opacity: 0;
        transform: translateY(-6px);
      }
    }

    @keyframes order-out {
      to {
        opacity: 0;
        transform: translateX(30px);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .order-in,
      .order-out {
        animation: none;
      }
    }
  `,
})
export class OrderQueue {
  private nextId = 4;
  readonly orders = signal<Order[]>([
    { id: 1, name: 'Naruto' },
    { id: 2, name: 'Goku' },
    { id: 3, name: 'Mikasa' },
  ]);

  add(count: number): void {
    const added = Array.from({ length: count }, (_, wave) => {
      const id = this.nextId++;
      return { id, name: NAMES[id % NAMES.length], wave };
    });
    this.orders.update((orders) => [...orders, ...added]);
  }

  serveFirst(): void {
    this.orders.update((orders) => orders.slice(1));
  }

  reverse(): void {
    this.orders.update((orders) => [...orders].reverse());
  }
}
