import { Component, inject, Injectable, input, signal } from '@angular/core';

/** The price of one bowl. A test can replace it with a fake. */
@Injectable({ providedIn: 'root' })
export class RamenPrices {
  readonly perBowl = 980;
}

/** The component under test: an input, a signal, a button and a service. */
@Component({
  selector: 'app-ramen-counter',
  template: `
    <h4 class="title">{{ customer() }}'s order</h4>
    <p class="bowls">Bowls: {{ bowls() }}</p>
    <p class="total">Total: {{ bowls() * prices.perBowl }} yen</p>
    <button type="button" (click)="add()">Add a bowl</button>
  `,
})
export class RamenCounter {
  readonly customer = input('Naruto');
  protected readonly prices = inject(RamenPrices);
  protected readonly bowls = signal(0);

  add(): void {
    this.bowls.update((count) => count + 1);
  }
}
