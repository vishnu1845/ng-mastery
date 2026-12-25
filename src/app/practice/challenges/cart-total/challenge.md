## Task

Fill in the three sums. Delivery costs **50**, and it is free when the subtotal is **500 or more** (an empty cart pays nothing). Then make the "Add one" buttons work.

## Starter

```ts
import { Component, computed, signal } from '@angular/core';

interface Item {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-root',
  template: `
    @for (item of items(); track item.id) {
      <p>
        {{ item.name }}: {{ item.quantity }} × {{ item.price }}
        <button [attr.aria-label]="'Add one ' + item.name">Add one</button>
      </p>
    }
    <p>Subtotal: {{ subtotal() }}</p>
    <p>Delivery: {{ delivery() }}</p>
    <p>Total: {{ total() }}</p>
    <button (click)="items.set([])">Empty the cart</button>
  `,
})
export class App {
  readonly items = signal<Item[]>([
    { id: 1, name: 'Scroll', price: 100, quantity: 2 },
    { id: 2, name: 'Shuriken', price: 150, quantity: 1 },
  ]);

  readonly subtotal = computed(() => 0);
  readonly delivery = computed(() => 0);
  readonly total = computed(() => 0);
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

interface Item {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-root',
  template: `
    @for (item of items(); track item.id) {
      <p>
        {{ item.name }}: {{ item.quantity }} × {{ item.price }}
        <button [attr.aria-label]="'Add one ' + item.name" (click)="addOne(item.id)">
          Add one
        </button>
      </p>
    }
    <p>Subtotal: {{ subtotal() }}</p>
    <p>Delivery: {{ delivery() }}</p>
    <p>Total: {{ total() }}</p>
    <button (click)="items.set([])">Empty the cart</button>
  `,
})
export class App {
  readonly items = signal<Item[]>([
    { id: 1, name: 'Scroll', price: 100, quantity: 2 },
    { id: 2, name: 'Shuriken', price: 150, quantity: 1 },
  ]);

  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  readonly delivery = computed(() => {
    const subtotal = this.subtotal();
    return subtotal === 0 || subtotal >= 500 ? 0 : 50;
  });
  readonly total = computed(() => this.subtotal() + this.delivery());

  addOne(id: number): void {
    this.items.update((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)),
    );
  }
}
```

## Hints

1. `reduce()` adds up a list: `items.reduce((sum, item) => sum + item.price * item.quantity, 0)`.
2. A `computed()` can read another one: `total` is `subtotal() + delivery()`.
3. To change one item, map to a new array and copy that item: `{ ...item, quantity: item.quantity + 1 }`.

## Why it works

Only `items` is real state. The three sums are derived from it, so there is no "remember to update the total" anywhere. Each `computed()` runs again only when something it read has changed.
