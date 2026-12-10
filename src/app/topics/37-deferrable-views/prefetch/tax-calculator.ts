import { Service } from '@angular/core';

/** Another lazy service, loaded with injectAsync() and no prefetch. */
@Service()
export class TaxCalculator {
  withTax(value: number): number {
    return Math.round(value * 1.2 * 100) / 100;
  }
}
