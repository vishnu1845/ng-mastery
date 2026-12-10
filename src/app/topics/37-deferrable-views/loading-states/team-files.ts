import { Component } from '@angular/core';

/** A fast chunk: nothing slows it down. */
@Component({
  selector: 'app-team-files',
  host: { 'data-state': 'content' },
  template: '<p class="state">7 shared files</p>',
})
export class TeamFiles {}
