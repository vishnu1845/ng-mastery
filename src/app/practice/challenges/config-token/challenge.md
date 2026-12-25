## Task

The shop's currency and tax are written straight into `PriceTag`. Move them into an **InjectionToken** called `SHOP_CONFIG`: with a default of 18% tax in `₹`, and another value for the "Tokyo" shop (10% in `¥`), provided only for that component.

## Starter

```ts
import { Component, input } from '@angular/core';

interface ShopConfig {
  currency: string;
  tax: number;
}

@Component({
  selector: 'app-price-tag',
  template: `<p>₹{{ amount() + (amount() * 18) / 100 }}</p>`,
})
export class PriceTag {
  readonly amount = input.required<number>();
}

@Component({
  selector: 'app-tokyo-shop',
  imports: [PriceTag],
  template: `<h2>Tokyo</h2>
    <app-price-tag [amount]="100" />`,
})
export class TokyoShop {}

@Component({
  selector: 'app-root',
  imports: [PriceTag, TokyoShop],
  template: `
    <h2>Pune</h2>
    <app-price-tag [amount]="100" />
    <app-tokyo-shop />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, inject, InjectionToken, input } from '@angular/core';

interface ShopConfig {
  currency: string;
  tax: number;
}

export const SHOP_CONFIG = new InjectionToken<ShopConfig>('SHOP_CONFIG', {
  factory: () => ({ currency: '₹', tax: 18 }),
});

@Component({
  selector: 'app-price-tag',
  template: `<p>{{ config.currency }}{{ amount() + (amount() * config.tax) / 100 }}</p>`,
})
export class PriceTag {
  readonly config = inject(SHOP_CONFIG);
  readonly amount = input.required<number>();
}

@Component({
  selector: 'app-tokyo-shop',
  imports: [PriceTag],
  providers: [{ provide: SHOP_CONFIG, useValue: { currency: '¥', tax: 10 } }],
  template: `<h2>Tokyo</h2>
    <app-price-tag [amount]="100" />`,
})
export class TokyoShop {}

@Component({
  selector: 'app-root',
  imports: [PriceTag, TokyoShop],
  template: `
    <h2>Pune</h2>
    <app-price-tag [amount]="100" />
    <app-tokyo-shop />
  `,
})
export class App {}
```

## Hints

1. An interface doesn't exist at runtime, so it can't be injected. `new InjectionToken<ShopConfig>('SHOP_CONFIG', { factory: () => … })` gives it a key and a default.
2. `inject(SHOP_CONFIG)` in `PriceTag` reads the value.
3. In `TokyoShop`: `providers: [{ provide: SHOP_CONFIG, useValue: { currency: '¥', tax: 10 } }]`.

## Why it works

Angular looks for a provider from the component upwards. The price tag inside `TokyoShop` finds that shop's value first; the one in `App` finds none and gets the token's default. Same component, different settings, and no input passed through every level.
