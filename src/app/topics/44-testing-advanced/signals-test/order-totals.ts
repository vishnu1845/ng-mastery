import { computed, effect, signal } from '@angular/core';

/** Signals, a computed and an effect: what each one needs in a test. */
export class OrderTotals {
  readonly bowls = signal(0);
  readonly total = computed(() => this.bowls() * 980);
  readonly log: string[] = [];

  constructor() {
    // effect() needs an injection context: create this class inside one
    effect(() => this.log.push(`bowls: ${this.bowls()}`));
  }
}
