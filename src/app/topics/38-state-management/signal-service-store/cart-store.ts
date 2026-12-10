import { computed, Service, signal } from '@angular/core';
import { addTo, CartLine, countOf, Product, totalOf } from '../_shared/catalog';

/** A store: one service that owns the cart. Components read signals and call methods. */
@Service()
export class CartStore {
  // STATE: private and writable, so only the store can change it
  private readonly lines = signal<CartLine[]>([]);

  // READ: public and read-only
  readonly items = this.lines.asReadonly();
  readonly count = computed(() => countOf(this.lines()));
  readonly total = computed(() => totalOf(this.lines()));

  // WRITE: the only ways in, each one makes a new array
  add(product: Product): void {
    this.lines.update((lines) => addTo(lines, product));
  }

  remove(id: number): void {
    this.lines.update((lines) => lines.filter((line) => line.id !== id));
  }

  clear(): void {
    this.lines.set([]);
  }
}
