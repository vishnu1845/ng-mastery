import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 50 MS after the block asks for it
await slowNetwork(50);

@Component({
  selector: 'app-team-chat',
  host: { 'data-state': 'content' },
  template: '<p class="state">#general: 12 unread</p>',
})
export class TeamChat {}
