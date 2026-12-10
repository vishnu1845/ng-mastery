import { Component } from '@angular/core';

/** The deferred part of the order summary. */
@Component({
  selector: 'app-shipping-estimate',
  host: { 'data-state': 'content' },
  template: '<p class="state">Shipping: $4.99, arrives Friday</p>',
})
export class ShippingEstimate {}
