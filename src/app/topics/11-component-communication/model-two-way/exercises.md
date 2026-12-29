# Write: A stepper with [(value)]

The parent writes `<app-stepper [(value)]="qty" />`, and both sides stay in step. One word in the child has to change.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-stepper',
  template: `<button (click)="value.set(value() + 1)">+</button> {{ value() }}`,
})
export class Stepper {
  readonly value = signal(1);
}

@Component({
  selector: 'app-root',
  imports: [Stepper],
  template: `
    <app-stepper />
    <p>Order: {{ qty() }}</p>
    <button (click)="qty.set(10)">Ten</button>
  `,
})
export class App {
  qty = signal(3);
}
```

## Solution

```ts
import { Component, model, signal } from '@angular/core';

@Component({
  selector: 'app-stepper',
  template: `<button (click)="value.set(value() + 1)">+</button> {{ value() }}`,
})
export class Stepper {
  readonly value = model(1);
}

@Component({
  selector: 'app-root',
  imports: [Stepper],
  template: `
    <app-stepper [(value)]="qty" />
    <p>Order: {{ qty() }}</p>
    <button (click)="qty.set(10)">Ten</button>
  `,
})
export class App {
  qty = signal(3);
}
```

## Checks

- "+" in the child changes the parent | see "Order: 3" | click "+" | see "Order: 4"
- "Ten" in the parent changes the child | click "Ten" | click "+" | see "Order: 11"

## Hint

`model()` is an input the child may also write. In the parent, use `[(value)]` with the signal itself, without brackets: `"qty"`.

## Why

`model(1)` creates an input `value` and an output `valueChange` together, and `[( )]` connects both to the parent's signal. `value.set()` in the child then changes the parent too.
