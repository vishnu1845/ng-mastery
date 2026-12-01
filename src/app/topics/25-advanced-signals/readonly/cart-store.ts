import { computed, Injectable, signal } from '@angular/core';

/** Only the store changes the items. Everyone else gets a read-only signal. */
@Injectable()
export class CartStore {
  // PRIVATE: writable
  private readonly _items = signal<string[]>([]);

  // PUBLIC: read-only views
  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);

  // THE ONLY WAYS TO CHANGE IT
  add(item: string): void {
    this._items.update((items) => [...items, item]);
  }

  clear(): void {
    this._items.set([]);
  }
}
