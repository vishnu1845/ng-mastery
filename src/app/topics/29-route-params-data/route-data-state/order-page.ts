import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';

interface CheckoutState {
  from: string;
  total: number;
}

/** The page for orders/:id. It reads static data and, if it came from checkout, the state. */
@Component({
  selector: 'app-order-page',
  template: `
    <h4 class="page-name">Order {{ id() }}</h4>
    <p class="param mono">
      data.breadcrumb = <strong class="data-value">"{{ breadcrumb() }}"</strong>
    </p>
    <p class="param mono">
      navigation state =
      <strong class="state-value">{{
        state ? 'from ' + state.from + ', ₹' + state.total : 'none'
      }}</strong>
    </p>
    <p class="param mono">
      history.state.from = <strong class="history-value">{{ historyFrom }}</strong>
    </p>
  `,
})
export class OrderPage {
  readonly id = input<string>();
  readonly breadcrumb = input<string>(); // from route data

  // NAVIGATION STATE: only there while this navigation runs, so read it in the constructor
  protected readonly state = inject(Router).currentNavigation()?.extras.state as
    CheckoutState | undefined;

  // THE BROWSER KEEPS IT in the history entry (survives a reload, not a new tab)
  protected readonly historyFrom =
    typeof history === 'undefined' ? 'n/a' : (history.state?.from ?? 'none');
}
