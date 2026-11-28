import { Component } from '@angular/core';
import { FestivalPriceCalculator, PriceCalculator } from './price-calculator';
import { PriceTag } from './price-tags';

/**
 * Swaps the calculator for everything inside it. PriceTag's code does not change:
 * it still asks for a PriceCalculator, and Angular hands it the festival one.
 */
@Component({
  selector: 'app-sale-section',
  imports: [PriceTag],
  providers: [{ provide: PriceCalculator, useClass: FestivalPriceCalculator }],
  template: `
    <app-price-tag item="Ramen bowl" [price]="500" />
    <app-price-tag item="Manga box set" [price]="2500" />
  `,
  styles: ':host { display: grid; gap: var(--space-2); }',
})
export class SaleSection {}
