import { Component } from '@angular/core';

/** Separate page */
@Component({
  selector: 'app-separate-page',
  template: `
    <h4 class="page-name">Separate page</h4>
    <p class="muted">Only imported with import(), so it got its own chunk.</p>
  `,
})
export default class SeparatePage {}
