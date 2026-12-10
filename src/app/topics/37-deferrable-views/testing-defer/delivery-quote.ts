import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 300 MS after the block asks for it
await slowNetwork(300);

@Component({
  selector: 'app-delivery-quote',
  host: { 'data-state': 'content' },
  template: '<p>Delivery: $4.99</p>',
})
export class DeliveryQuote {}
