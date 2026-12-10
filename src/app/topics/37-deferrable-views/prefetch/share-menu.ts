import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 600 MS after something asks for it
await slowNetwork(600);

@Component({
  selector: 'app-share-menu',
  host: { 'data-state': 'content' },
  template: '<p class="state">Share: copy link, email</p>',
})
export class ShareMenu {}
