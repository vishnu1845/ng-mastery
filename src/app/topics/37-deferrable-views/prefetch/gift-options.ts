import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 600 MS after something asks for it
await slowNetwork(600);

@Component({
  selector: 'app-gift-options',
  host: { 'data-state': 'content' },
  template: '<p class="state">Gift wrap +$4</p>',
})
export class GiftOptions {}
