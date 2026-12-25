## Task

`Stepper` shows a quantity with + and − buttons, but it must not own the number: the **parent** does. The stepper gets `value` through an input and tells the parent about a change through an **output**. The parent keeps the quantity between 0 and 5 and shows the total price.

## Starter

```ts
import { Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-stepper',
  template: `
    <button aria-label="Less">−</button>
    <strong>{{ value() }}</strong>
    <button aria-label="More">+</button>
  `,
})
export class Stepper {
  readonly value = input.required<number>();
}

@Component({
  selector: 'app-root',
  imports: [Stepper],
  template: `
    <h1>Ramen, 120 each</h1>
    <app-stepper [value]="quantity()" />
    <p>Total: {{ total() }}</p>
  `,
})
export class App {
  readonly quantity = signal(1);
  readonly total = computed(() => this.quantity() * 120);
}
```

## Solution

```ts
import { Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-stepper',
  template: `
    <button aria-label="Less" (click)="changed.emit(value() - 1)">−</button>
    <strong>{{ value() }}</strong>
    <button aria-label="More" (click)="changed.emit(value() + 1)">+</button>
  `,
})
export class Stepper {
  readonly value = input.required<number>();
  readonly changed = output<number>();
}

@Component({
  selector: 'app-root',
  imports: [Stepper],
  template: `
    <h1>Ramen, 120 each</h1>
    <app-stepper [value]="quantity()" (changed)="setQuantity($event)" />
    <p>Total: {{ total() }}</p>
  `,
})
export class App {
  readonly quantity = signal(1);
  readonly total = computed(() => this.quantity() * 120);

  setQuantity(value: number): void {
    this.quantity.set(Math.min(5, Math.max(0, value)));
  }
}
```

## Hints

1. In the child: `readonly changed = output<number>();` and `changed.emit(value() + 1)` on a click.
2. In the parent: `(changed)="setQuantity($event)"`. `$event` is the number the child sent.
3. The limits live in the parent: `Math.min(5, Math.max(0, value))`.

## Why it works

Inputs go down, outputs go up. The stepper only says "someone wants 3", and the parent decides. That keeps the number in one place, and the same stepper can be used where the limits are different.
