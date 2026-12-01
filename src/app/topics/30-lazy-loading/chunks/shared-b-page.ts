import { Component } from '@angular/core';
import { cheapest } from './price-table';

/** Shared page B: imports price-table.ts, like the other shared page. */
@Component({
  selector: 'app-shared-b-page',
  template: `
    <h4 class="page-name">Shared page B</h4>
    <p class="muted">Cheapest: {{ best }}</p>
  `,
})
export default class SharedBPage {
  protected readonly best = cheapest();
}
