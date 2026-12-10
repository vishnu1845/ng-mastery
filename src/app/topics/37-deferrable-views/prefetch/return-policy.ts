import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 800 MS after something asks for it
await slowNetwork(800);

@Component({
  selector: 'app-return-policy',
  host: { 'data-state': 'content' },
  template: '<p class="state">Returns: free for 30 days</p>',
})
export class ReturnPolicy {}
