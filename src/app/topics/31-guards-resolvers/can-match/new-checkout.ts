import { Component } from '@angular/core';

/** The new checkout page. */
@Component({
  selector: 'app-new-checkout',
  template: `
    <h4 class="page-name">New checkout</h4>
    <p class="muted">The flag is on, so canMatch let this route match.</p>
  `,
})
export default class NewCheckout {}
