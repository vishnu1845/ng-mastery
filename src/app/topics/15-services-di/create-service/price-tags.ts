import { Component, inject, input } from '@angular/core';
import { PriceCalculator } from './price-calculator';

/** ❌ Creates its own calculator with `new`: a private copy that nobody can replace. */
@Component({
  selector: 'app-price-tag-new',
  styleUrl: './price-tags.scss',
  template: `
    <p class="item">
      {{ item() }}: <strong>₹{{ calculator.total(price()) }}</strong>
    </p>
    <p class="mono">uses {{ calculator.id }}</p>
  `,
})
export class PriceTagNew {
  readonly item = input('');
  readonly price = input(0);
  protected readonly calculator = new PriceCalculator();
}

/** ✅ Asks Angular for a calculator: shared, and replaceable from outside. */
@Component({
  selector: 'app-price-tag',
  styleUrl: './price-tags.scss',
  template: `
    <p class="item">
      {{ item() }}: <strong>₹{{ calculator.total(price()) }}</strong>
    </p>
    <p class="mono">uses {{ calculator.id }}</p>
  `,
})
export class PriceTag {
  readonly item = input('');
  readonly price = input(0);
  protected readonly calculator = inject(PriceCalculator);
}
