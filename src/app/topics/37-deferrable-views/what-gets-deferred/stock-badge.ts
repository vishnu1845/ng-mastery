import { Component } from '@angular/core';

@Component({
  selector: 'app-stock-badge',
  host: { 'data-state': 'content' },
  template: '<p class="state">In stock: 12</p>',
})
export class StockBadge {}
