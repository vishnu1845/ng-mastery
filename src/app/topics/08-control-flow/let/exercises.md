# Write: Say it once with @let

The template works out the same price three times. Put it into a `@let` called `total`, and use that. The page must look the same.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Tickets: {{ qty() }}, price: {{ qty() * 90 }}</p>
    @if (qty() * 90 > 200) {
      <p>{{ qty() * 90 }} is a lot of money</p>
    }
    <button (click)="qty.set(qty() + 1)">One more</button>
  `,
})
export class App {
  qty = signal(1);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @let total = qty() * 90;
    <p>Tickets: {{ qty() }}, price: {{ total }}</p>
    @if (total > 200) {
      <p>{{ total }} is a lot of money</p>
    }
    <button (click)="qty.set(qty() + 1)">One more</button>
  `,
})
export class App {
  qty = signal(1);
}
```

## Checks

- The page works as before | see "Tickets: 1, price: 90" | click "One more" 2 times | see "Tickets: 3, price: 270" | see "270 is a lot of money"
- The price is a `@let` | code has "@let total"

## Hint

`@let name = expression;` stands on its own line in the template, with a semicolon. After that, `total` needs no brackets.

## Why

`@let` gives a template expression a name. Angular works it out again when a signal in it changes, so it is always right. When the value is needed in the class too, use a `computed()`.
