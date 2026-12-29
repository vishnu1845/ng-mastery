# Write: A directive that marks the price

`appPrice` makes its element **green** when the number is below 100, and **red** when it is not. Finish the directive.

## Code

```ts
import { Component, Directive, input, signal } from '@angular/core';

@Directive({
  selector: '[appPrice]',
  host: {
    // your binding here
  },
})
export class Price {
  readonly appPrice = input.required<number>();
}

@Component({
  selector: 'app-root',
  imports: [Price],
  template: `
    <b [appPrice]="price()">{{ price() }}</b>
    <button (click)="price.set(250)">Raise</button>
  `,
})
export class App {
  price = signal(40);
}
```

## Solution

```ts
import { Component, Directive, input, signal } from '@angular/core';

@Directive({
  selector: '[appPrice]',
  host: {
    '[style.color]': `appPrice() < 100 ? 'green' : 'red'`,
  },
})
export class Price {
  readonly appPrice = input.required<number>();
}

@Component({
  selector: 'app-root',
  imports: [Price],
  template: `
    <b [appPrice]="price()">{{ price() }}</b>
    <button (click)="price.set(250)">Raise</button>
  `,
})
export class App {
  price = signal(40);
}
```

## Checks

- A low price is green | style color of "b" is "rgb(0, 128, 0)"
- A high price is red | click "Raise" | style color of "b" is "rgb(255, 0, 0)"

## Hint

A directive changes the element it sits on through `host`. The key is a style binding: `'[style.color]'`, and the value is an expression in a string.

## Why

The input has the same name as the selector, so one attribute both switches the directive on and gives it its value: `[appPrice]="40"`. That is how `routerLink` works too.
