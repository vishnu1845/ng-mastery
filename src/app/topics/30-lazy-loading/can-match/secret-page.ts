import { Component } from '@angular/core';

/** Secret */
@Component({
  selector: 'app-secret-page',
  template: `
    <h4 class="page-name">Secret</h4>
    <p class="muted">You should never see this.</p>
  `,
})
export default class SecretPage {}
