# Write: A price list for people

Show the price as `$1,299.50`, the date as `Jan 31, 2027` and the discount as `25%`. Use built-in pipes only.

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Price: {{ price }}</p>
    <p>Until: {{ until }}</p>
    <p>Discount: {{ discount }}</p>
  `,
})
export class App {
  price = 1299.5;
  until = new Date(2027, 0, 31);
  discount = 0.25;
}
```

## Solution

```ts
import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, DatePipe, PercentPipe],
  template: `
    <p>Price: {{ price | currency }}</p>
    <p>Until: {{ until | date }}</p>
    <p>Discount: {{ discount | percent }}</p>
  `,
})
export class App {
  price = 1299.5;
  until = new Date(2027, 0, 31);
  discount = 0.25;
}
```

## Checks

- The price has a currency | see "Price: $1,299.50"
- The date is easy to read | see "Until: Jan 31, 2027"
- The discount is a percentage | see "Discount: 25%"

## Hint

`{{ value | pipeName }}`. Pipes come from `@angular/common`, and the component must import them: `CurrencyPipe`, `DatePipe`, `PercentPipe`.

## Why

A pipe changes how a value **looks**, never the value itself: `price` is still the number 1299.5. Their defaults follow the app's language, which is `en-US` until you set another one.
