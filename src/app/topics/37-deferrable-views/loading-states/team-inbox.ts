import { Component } from '@angular/core';
import { brokenNetwork } from '../_shared/network';

// A BROKEN CHUNK: importing this file fails, like a 404 after a new deploy
brokenNetwork();

/** Never shown in a production build: its chunk always fails to load. */
@Component({
  selector: 'app-team-inbox',
  host: { 'data-state': 'content' },
  template: '<p class="state">3 new messages</p>',
})
export class TeamInbox {}
