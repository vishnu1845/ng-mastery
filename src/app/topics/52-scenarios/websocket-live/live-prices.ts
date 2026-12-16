import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { Dish } from './fake-price-server';
import { PriceFeed } from './price-feed';

interface Row {
  dish: Dish;
  price: number | null;
  change: number;
}

/** A live price board: tick a dish to watch it. */
@Component({
  selector: 'app-live-prices',
  template: `
    <p class="line">
      Status: <strong class="status">{{ feed.status() }}</strong> · updates:
      <span class="count">{{ updates() }}</span>
    </p>
    <ul class="board">
      @for (row of rows(); track row.dish) {
        <li>
          <label class="row">
            <input type="checkbox" [checked]="watching(row.dish)" (change)="toggle(row.dish)" />
            {{ row.dish }}
          </label>
          <span
            class="mono price"
            [class.text-success]="row.change > 0"
            [class.text-danger]="row.change < 0"
          >
            {{ row.price === null ? '–' : row.price + ' ¥' }}
            {{ row.change > 0 ? '▲' : row.change < 0 ? '▼' : '' }}
          </span>
        </li>
      }
    </ul>
  `,
  styles: `
    .board {
      display: grid;
      gap: var(--space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--space-2);
    }
  `,
})
export class LivePrices {
  protected readonly feed = inject(PriceFeed);
  readonly rows = signal<Row[]>(
    (['RAMEN', 'GYOZA', 'MOCHI'] as Dish[]).map((dish) => ({ dish, price: null, change: 0 })),
  );
  readonly updates = signal(0);
  private readonly watched = new Map<Dish, Subscription>();

  constructor() {
    // Leaving the page unsubscribes everything, which closes the socket
    inject(DestroyRef).onDestroy(() =>
      this.watched.forEach((subscription) => subscription.unsubscribe()),
    );
  }

  watching(dish: Dish): boolean {
    return this.watched.has(dish);
  }

  toggle(dish: Dish): void {
    const running = this.watched.get(dish);
    if (running) {
      running.unsubscribe();
      this.watched.delete(dish);
      return;
    }
    this.watched.set(
      dish,
      this.feed.price(dish).subscribe((update) => {
        this.updates.update((count) => count + 1);
        this.rows.update((rows) =>
          rows.map((row) =>
            row.dish === update.dish
              ? {
                  ...row,
                  price: update.price,
                  change: row.price === null ? 0 : update.price - row.price,
                }
              : row,
          ),
        );
      }),
    );
  }
}
