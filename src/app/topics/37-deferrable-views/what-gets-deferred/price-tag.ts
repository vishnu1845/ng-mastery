import { Component } from '@angular/core';

@Component({
  selector: 'app-price-tag',
  host: { 'data-state': 'content' },
  template: '<p class="state">$1,299</p>',
})
export class PriceTag {}
