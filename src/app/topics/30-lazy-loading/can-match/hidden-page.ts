import { Component } from '@angular/core';

/** Hidden */
@Component({
  selector: 'app-hidden-page',
  template: `
    <h4 class="page-name">Hidden</h4>
    <p class="muted">You should never see this.</p>
  `,
})
export default class HiddenPage {}
