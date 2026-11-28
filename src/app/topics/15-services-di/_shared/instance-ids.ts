import { Service } from '@angular/core';

/**
 * DEMO ONLY: hands out readable ids like "PriceCalculator #2", so a demo can show
 * which instance a component received. One counter per class name, per app.
 */
@Service()
export class InstanceIds {
  private readonly counters = new Map<string, number>();

  next(name: string): string {
    const count = (this.counters.get(name) ?? 0) + 1;
    this.counters.set(name, count);
    return `${name} #${count}`;
  }
}
