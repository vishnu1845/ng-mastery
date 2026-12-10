import { Component, computed, effect, inject, Service, signal } from '@angular/core';
import { addTo, CartLine, Product, totalOf } from '../_shared/catalog';
import { CartStore } from './cart-store';

/** The CartStore, with a counter in its computed total. */
@Service()
export class CountingCart {
  private readonly lines = signal<CartLine[]>([]);
  readonly items = this.lines.asReadonly();
  runs = 0;
  readonly total = computed(() => {
    this.runs++;
    return totalOf(this.lines());
  });

  add(product: Product): void {
    this.lines.update((lines) => addTo(lines, product));
  }
}

/** A cart that saves itself to localStorage with effect(), and starts from what was saved. */
@Service()
export class SavedCart {
  static readonly KEY = 'ng-mastery-demo-cart';
  private readonly lines = signal<CartLine[]>(
    JSON.parse(localStorage.getItem(SavedCart.KEY) ?? '[]') as CartLine[],
  );
  readonly items = this.lines.asReadonly();

  constructor() {
    // SAVE after every change (effects run during change detection, after the change)
    effect(() => localStorage.setItem(SavedCart.KEY, JSON.stringify(this.lines())));
  }

  add(product: Product): void {
    this.lines.update((lines) => addTo(lines, product));
  }
}

/** Uses the root CartStore. */
@Component({ selector: 'app-root-user', template: '' })
export class RootUser {
  readonly cart = inject(CartStore);
}

/** Gets its own CartStore: providers on the component. */
@Component({ selector: 'app-own-user', providers: [CartStore], template: '' })
export class OwnUser {
  readonly cart = inject(CartStore);
}
