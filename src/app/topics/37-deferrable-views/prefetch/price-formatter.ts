import { Service } from '@angular/core';

/** A service in its own chunk, loaded with injectAsync(). */
@Service()
export class PriceFormatter {
  private readonly money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  format(value: number): string {
    return this.money.format(value);
  }
}
