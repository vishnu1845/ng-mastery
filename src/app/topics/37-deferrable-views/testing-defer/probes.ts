import { Component } from '@angular/core';
import { DeliveryQuote } from './delivery-quote';
import { ShippingEstimate } from './shipping-estimate';

// WHAT whenStable() WAITS FOR: one trigger per host

@Component({
  selector: 'app-stable-immediate',
  imports: [DeliveryQuote],
  template: `
    @defer (on immediate) {
      <app-delivery-quote />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class StableImmediate {}

@Component({
  selector: 'app-stable-timer',
  imports: [ShippingEstimate],
  template: `
    @defer (on timer(1s)) {
      <app-shipping-estimate />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class StableTimer {}

@Component({
  selector: 'app-stable-viewport',
  imports: [ShippingEstimate],
  template: `
    @defer (on viewport) {
      <app-shipping-estimate />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class StableViewport {}
