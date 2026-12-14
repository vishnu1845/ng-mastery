import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';

// SECTION PRICE TAG: one small component, followed through ng build

/** Shows what a customer pays for a bowl of ramen. */
@Component({
  selector: 'app-price-tag',
  imports: [CurrencyPipe],
  template: `<p class="tag">Ramen for {{ customer() }}: {{ price() | currency: 'JPY' }}</p>`,
  styles: `
    .tag {
      margin: 0;
      font-weight: 600;
    }
  `,
})
export class PriceTag {
  readonly customer = input<string>('Naruto');
  readonly price = input<number>(980);
}

/** Exported, but no file imports it: tree shaking leaves it out of the build. */
export function unusedDiscount(price: number): string {
  return `UNUSED-DISCOUNT-4101: ${price * 0.9}`;
}
