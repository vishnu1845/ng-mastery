import { Component } from '@angular/core';

/** Also imported statically */
@Component({
  selector: 'app-static-page',
  template: `
    <h4 class="page-name">Also imported statically</h4>
    <p class="muted">The demo imports this file too, so it is already in the demo's chunk.</p>
  `,
})
export default class StaticPage {}
