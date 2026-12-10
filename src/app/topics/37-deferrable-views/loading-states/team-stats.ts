import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 400 MS after the block asks for it
await slowNetwork(400);

@Component({
  selector: 'app-team-stats',
  host: { 'data-state': 'content' },
  template: '<p class="state">Sprint velocity: 42 points</p>',
})
export class TeamStats {}
