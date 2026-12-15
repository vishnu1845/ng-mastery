import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** An order summary: template messages, a pipe inside a message, and $localize in TypeScript. */
@Component({
  selector: 'app-order-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe],
  // Line breaks inside i18n text become part of the message (and its id), so no reformatting
  // prettier-ignore
  template: `
    <h4 i18n="@@orderTitle">Your order</h4>
    <p class="who" i18n="order line">{{ name() }} ordered {bowls(), plural,
      =1 {one bowl} other {{{ bowls() }} bowls}}.</p>
    <p class="total" i18n="order total">Total: {{ total() | currency: 'EUR' }}</p>
    <p class="status">{{ status() }}</p>
  `,
  styles: `
    :host {
      display: block;
    }
    h4 {
      margin: 0 0 0.25rem;
    }
    p {
      margin: 0.25rem 0;
    }
  `,
})
export class OrderCard {
  readonly name = input('Mikasa');
  readonly bowls = input(2);
  protected readonly total = computed(() => this.bowls() * 9.5);

  // $localize in TypeScript translates every time this runs, not once per component
  protected readonly status = computed(
    () => $localize`:order status:Ready in ${this.bowls() * 4}:minutes: minutes`,
  );
}
