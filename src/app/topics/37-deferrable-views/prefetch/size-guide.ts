import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 600 MS after something asks for it
await slowNetwork(600);

@Component({
  selector: 'app-size-guide',
  host: { 'data-state': 'content' },
  template: '<p class="state">Size guide: S 36, M 40, L 44</p>',
})
export class SizeGuide {}
