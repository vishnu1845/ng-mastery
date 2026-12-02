import { Component } from '@angular/core';

/** The old checkout page. */
@Component({
  selector: 'app-old-checkout',
  template: `
    <h4 class="page-name">Old checkout</h4>
    <p class="muted">The new route did not match, so the router used this one.</p>
  `,
})
export default class OldCheckout {}
