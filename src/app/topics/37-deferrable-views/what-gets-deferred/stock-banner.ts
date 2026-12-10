import { Component } from '@angular/core';
import { StockBadge } from './stock-badge';

/** An eager component that imports StockBadge the normal way. */
@Component({
  selector: 'app-stock-banner',
  imports: [StockBadge],
  template: '<app-stock-badge />',
})
export class StockBanner {}
