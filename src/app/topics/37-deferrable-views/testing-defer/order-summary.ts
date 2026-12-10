import { Component } from '@angular/core';
import { ShippingEstimate } from './shipping-estimate';

/** The component the spec tests: a @defer block with all four states. */
@Component({
  selector: 'app-order-summary',
  imports: [ShippingEstimate],
  template: `
    <h4 class="side-title">Order #1042 · 2 items</h4>
    @defer (on viewport) {
      <app-shipping-estimate />
    } @placeholder {
      <p class="state" data-state="placeholder">Shipping: scroll down to see it</p>
    } @loading {
      <p class="state state-loading" data-state="loading">Estimating shipping…</p>
    } @error {
      <p class="state state-error" data-state="error">Couldn't estimate shipping.</p>
    }
  `,
  styleUrl: '../_shared/defer-lesson.scss',
})
export class OrderSummary {}
