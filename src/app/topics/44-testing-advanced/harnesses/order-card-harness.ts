import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

export interface OrderCardFilters extends BaseHarnessFilters {
  name?: string | RegExp;
}

/** Tests talk to OrderCard through this, never through its CSS classes. */
export class OrderCardHarness extends ComponentHarness {
  static hostSelector = 'app-order-card';

  private readonly nameEl = this.locatorFor('.name');
  private readonly totalEl = this.locatorFor('.total');
  private readonly button = this.locatorFor('button');

  /** Finds the card with this item name. */
  static with(filters: OrderCardFilters = {}): HarnessPredicate<OrderCardHarness> {
    return new HarnessPredicate(OrderCardHarness, filters).addOption(
      'name',
      filters.name,
      (harness, name) => HarnessPredicate.stringMatches(harness.getName(), name),
    );
  }

  async getName(): Promise<string> {
    return (await this.nameEl()).text();
  }

  async getTotal(): Promise<string> {
    return (await this.totalEl()).text();
  }

  async order(): Promise<void> {
    await (await this.button()).click();
  }
}
