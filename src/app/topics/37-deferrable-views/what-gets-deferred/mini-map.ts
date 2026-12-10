import { Component } from '@angular/core';

@Component({
  selector: 'app-mini-map',
  host: { 'data-state': 'content' },
  template: '<p class="state">🗺️ Store map: aisle 4</p>',
})
export class MiniMap {}
