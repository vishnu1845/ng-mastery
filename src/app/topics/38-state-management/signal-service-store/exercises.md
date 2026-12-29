# Write: A small store

Finish the store: the state is private, `total` is worked out from it, and `add()` is the only way to change it.

## Code

```ts
import { Component, computed, inject, Service, signal } from '@angular/core';

interface Item {
  name: string;
  price: number;
}

@Service()
export class CartStore {
  private readonly state = signal<Item[]>([]);

  readonly items = this.state.asReadonly();
  readonly total = computed(() => 0);

  add(item: Item) {}
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="cart.add({ name: 'Ramen', price: 90 })">Ramen</button>
    <button (click)="cart.add({ name: 'Tea', price: 20 })">Tea</button>
    <p>{{ cart.items().length }} items, {{ cart.total() }} coins</p>
  `,
})
export class App {
  protected readonly cart = inject(CartStore);
}
```

## Solution

```ts
import { Component, computed, inject, Service, signal } from '@angular/core';

interface Item {
  name: string;
  price: number;
}

@Service()
export class CartStore {
  private readonly state = signal<Item[]>([]);

  readonly items = this.state.asReadonly();
  readonly total = computed(() => this.state().reduce((sum, item) => sum + item.price, 0));

  add(item: Item) {
    this.state.update((items) => [...items, item]);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="cart.add({ name: 'Ramen', price: 90 })">Ramen</button>
    <button (click)="cart.add({ name: 'Tea', price: 20 })">Tea</button>
    <p>{{ cart.items().length }} items, {{ cart.total() }} coins</p>
  `,
})
export class App {
  protected readonly cart = inject(CartStore);
}
```

## Checks

- Every item is counted | see "0 items, 0 coins" | click "Ramen" | click "Tea" | see "2 items, 110 coins"
- Same item twice is fine | click "Ramen" 2 times | see "2 items, 180 coins"

## Hint

`update()` with a new array, and `reduce()` in the `computed()`.

## Why

Private state in, read-only signals out, methods for every change: this is all a store needs for most apps. NgRx SignalStore gives the same shape with less writing, once you have many of them.
