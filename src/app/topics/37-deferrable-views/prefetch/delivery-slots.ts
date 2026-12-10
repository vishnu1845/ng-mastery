import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 400 MS after something asks for it
await slowNetwork(400);

@Component({
  selector: 'app-delivery-slots',
  host: { 'data-state': 'content' },
  template: '<p class="state">Delivery: Mon 9–12, Tue 14–18</p>',
})
export class DeliverySlots {}
