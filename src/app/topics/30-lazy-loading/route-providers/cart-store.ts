import { DestroyRef, inject, Injectable, signal } from '@angular/core';

let created = 0;
let destroyed = 0;

/** Counts of CartStore instances, kept outside them so they survive the instances. */
export const cartStoreLog = signal({ created: 0, destroyed: 0 });

/** State for the cart pages only: provided on the 'cart' route, not in root. */
@Injectable()
export class CartStore {
  readonly instance = ++created;
  readonly items = signal<string[]>([]);

  constructor() {
    cartStoreLog.set({ created, destroyed });
    inject(DestroyRef).onDestroy(() => cartStoreLog.set({ created, destroyed: ++destroyed }));
  }

  add(item: string): void {
    this.items.update((items) => [...items, item]);
  }
}
