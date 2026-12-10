import { Component } from '@angular/core';
import { slowNetwork } from '../_shared/network';

// A SLOW CHUNK: this file arrives 1.5 s after the block asks for it
await slowNetwork(1500);

/** The team list. Its chunk is slow, so the block shows @loading meanwhile. */
@Component({
  selector: 'app-team-roster',
  host: { 'data-state': 'content' },
  template: `
    <ul class="state">
      @for (person of team; track person) {
        <li>{{ person }}</li>
      }
    </ul>
  `,
})
export class TeamRoster {
  protected readonly team = ['Kakashi (lead)', 'Sakura', 'Sasuke', 'Naruto'];
}
