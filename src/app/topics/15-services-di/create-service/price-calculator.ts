import { inject, Service } from '@angular/core';
import { InstanceIds } from '../_shared/instance-ids';

/** Business logic that more than one component needs: the price after tax. */
@Service()
export class PriceCalculator {
  readonly id = inject(InstanceIds).next(this.kind());
  protected readonly taxRate = 0.18;

  // DEMO ONLY: the name shown next to the id
  protected kind(): string {
    return 'PriceCalculator';
  }

  total(price: number): number {
    return Math.round(price * (1 + this.taxRate));
  }
}

/** A different calculator with the same API: festival sale, 20% off before tax. */
@Service({ autoProvided: false })
export class FestivalPriceCalculator extends PriceCalculator {
  protected override kind(): string {
    return 'FestivalPriceCalculator';
  }

  override total(price: number): number {
    return super.total(price * 0.8);
  }
}
