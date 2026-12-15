import { computed, inject, Injectable, signal } from '@angular/core';

/** Prices from "the server". A test can swap it for a fake. */
@Injectable({ providedIn: 'root' })
export class PriceList {
  priceOf(name: string): number {
    return name === 'Ramen' ? 980 : 450;
  }
}

/** A cart that needs another service: it uses inject(), so it needs an injector. */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly prices = inject(PriceList);
  private readonly items = signal<string[]>([]);
  readonly total = computed(() =>
    this.items().reduce((sum, name) => sum + this.prices.priceOf(name), 0),
  );

  add(name: string): void {
    this.items.update((items) => [...items, name]);
  }
}
