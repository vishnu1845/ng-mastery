import { Component } from '@angular/core';
import { cheapest } from './price-table';

/** Shared page A: imports price-table.ts, like the other shared page. */
@Component({
  selector: 'app-shared-a-page',
  template: `
    <h4 class="page-name">Shared page A</h4>
    <p class="muted">Cheapest: {{ best }}</p>
  `,
})
export default class SharedAPage {
  protected readonly best = cheapest();
}
