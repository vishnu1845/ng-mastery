# Fix: Anybody can break the cart

`Cart` lets every component write into its list. Make the list **read-only** from outside; only `add()` may change it. The button "Cheat" must stop compiling, so remove it too.

## Code

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Cart {
  readonly items = signal<string[]>([]);

  add(item: string) {
    this.items.update((items) => [...items, item]);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <p>Items: {{ cart.items().length }}</p>
    <button (click)="cart.add('Katana')">Add</button>
    <button (click)="cart.items.set([])">Cheat</button>
  `,
})
export class App {
  protected readonly cart = inject(Cart);
}
```

## Solution

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Cart {
  private readonly list = signal<string[]>([]);
  readonly items = this.list.asReadonly();

  add(item: string) {
    this.list.update((items) => [...items, item]);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <p>Items: {{ cart.items().length }}</p>
    <button (click)="cart.add('Katana')">Add</button>
  `,
})
export class App {
  protected readonly cart = inject(Cart);
}
```

## Checks

- "Add" still works | see "Items: 0" | click "Add" 2 times | see "Items: 2"
- The public list can only be read | code has ".asReadonly()" | code has no "Cheat"

## Hint

Two fields: a private signal the service writes to, and a public one made from it with `asReadonly()`.

## Why

When only the service can write, every change goes through a method you can find, log and test. `asReadonly()` is the same signal without `set` and `update`.
