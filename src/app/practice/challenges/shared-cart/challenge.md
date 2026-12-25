## Task

The products and the badge are separate components that don't know each other. Write a `CartService` that keeps the count in a signal, so "Add" in one component changes the badge in the other. Components may read the count but only the service may change it.

## Starter

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class CartService {
  // the count, and a way to add
}

@Component({ selector: 'app-badge', template: `<strong>Cart: 0</strong>` })
export class Badge {}

@Component({
  selector: 'app-products',
  template: ` <p>Kunai <button>Add</button></p> `,
})
export class Products {}

@Component({
  selector: 'app-root',
  imports: [Badge, Products],
  template: `
    <app-badge />
    <app-products />
    <app-products />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class CartService {
  private readonly items = signal(0);
  readonly count = this.items.asReadonly();

  add(): void {
    this.items.update((count) => count + 1);
  }
}

@Component({ selector: 'app-badge', template: `<strong>Cart: {{ cart.count() }}</strong>` })
export class Badge {
  readonly cart = inject(CartService);
}

@Component({
  selector: 'app-products',
  template: ` <p>Kunai <button (click)="cart.add()">Add</button></p> `,
})
export class Products {
  readonly cart = inject(CartService);
}

@Component({
  selector: 'app-root',
  imports: [Badge, Products],
  template: `
    <app-badge />
    <app-products />
    <app-products />
  `,
})
export class App {}
```

## Hints

1. `inject(CartService)` in both components gives them the **same** service.
2. Keep the writable signal private and show the outside world `this.items.asReadonly()`.
3. `add()` belongs in the service: `this.items.update((count) => count + 1)`.

## Why it works

A service made with `@Service()` (or `providedIn: 'root'`) is created once for the whole app, so everybody who injects it shares its state. `asReadonly()` keeps the rule honest: components can show the count, but only the service's methods change it.
