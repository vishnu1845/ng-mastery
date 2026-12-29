# Write: Two siblings, one cart

`AddButton` and `Badge` don't know each other. Let them share the `Cart` service, so the badge counts the clicks.

## Code

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Cart {
  readonly count = signal(0);
}

@Component({
  selector: 'app-add-button',
  template: `<button>Add</button>`,
})
export class AddButton {}

@Component({
  selector: 'app-badge',
  template: `<p>Cart: 0</p>`,
})
export class Badge {}

@Component({
  selector: 'app-root',
  imports: [AddButton, Badge],
  template: `
    <app-badge />
    <app-add-button />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Cart {
  readonly count = signal(0);
}

@Component({
  selector: 'app-add-button',
  template: `<button (click)="cart.count.set(cart.count() + 1)">Add</button>`,
})
export class AddButton {
  protected readonly cart = inject(Cart);
}

@Component({
  selector: 'app-badge',
  template: `<p>Cart: {{ cart.count() }}</p>`,
})
export class Badge {
  protected readonly cart = inject(Cart);
}

@Component({
  selector: 'app-root',
  imports: [AddButton, Badge],
  template: `
    <app-badge />
    <app-add-button />
  `,
})
export class App {}
```

## Checks

- The badge counts the clicks of the other component | see "Cart: 0" | click "Add" 2 times | see "Cart: 2"
- Both use the same service | code has "inject(Cart)"

## Hint

`inject(Cart)` in both components gives both the **same** instance.

## Why

A service from `@Service()` exists once in the app, so a signal in it is shared state. Nobody passes anything up or down, and `App` doesn't even know about the cart.
