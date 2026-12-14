/** A small class the Jasmine and Vitest examples test. */
export class RamenShop {
  readonly orders: string[] = [];

  /** Takes an order and returns the ticket number. */
  order(name: string): number {
    this.orders.push(name);
    return this.orders.length;
  }
}
