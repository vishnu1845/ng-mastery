import { Component } from '@angular/core';

@Component({
  selector: 'app-sales-chart',
  host: { 'data-state': 'content' },
  template: '<p class="state">Sales this week: ▁▃▅▇▆▇█</p>',
})
export class SalesChart {}
