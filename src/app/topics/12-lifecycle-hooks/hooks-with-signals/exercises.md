# Write: ngOnChanges, without ngOnChanges

The price with tax is worked out in `ngOnChanges`. Write the component with `input()` and `computed()`, and delete the hook.

## Code

```ts
import { Component, Input, OnChanges, signal } from '@angular/core';

@Component({ selector: 'app-price', template: `<p>With tax: {{ total }}</p>` })
export class Price implements OnChanges {
  @Input() price = 0;
  total = 0;

  ngOnChanges() {
    this.total = this.price * 1.2;
  }
}

@Component({
  selector: 'app-root',
  imports: [Price],
  template: `
    <app-price [price]="price()" />
    <button (click)="price.set(200)">Raise</button>
  `,
})
export class App {
  price = signal(100);
}
```

## Solution

```ts
import { Component, computed, input, signal } from '@angular/core';

@Component({ selector: 'app-price', template: `<p>With tax: {{ total() }}</p>` })
export class Price {
  readonly price = input(0);
  readonly total = computed(() => this.price() * 1.2);
}

@Component({
  selector: 'app-root',
  imports: [Price],
  template: `
    <app-price [price]="price()" />
    <button (click)="price.set(200)">Raise</button>
  `,
})
export class App {
  price = signal(100);
}
```

## Checks

- The total follows the price | see "With tax: 120" | click "Raise" | see "With tax: 240"
- No hook is left | code has no "ngOnChanges" | code has "computed("

## Hint

`price = input(0)` is a signal, so a `computed()` can read it: `computed(() => this.price() * 1.2)`.

## Why

`ngOnChanges` was the place to react to an input. With signal inputs, a `computed()` says the same as one formula, and it can't forget to run.
