import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// THIS CHUNK ARRIVES 300 MS after the block asks for it
await slowNetwork(300);

@Component({
  selector: 'app-team-calendar',
  host: { 'data-state': 'content' },
  template: '<p class="state">Stand-up at 10:00</p>',
})
export class TeamCalendar {}
