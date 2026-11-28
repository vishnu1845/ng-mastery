import { Component, signal } from '@angular/core';
import { PriceTag, PriceTagNew } from './price-tags';
import { SaleSection } from './sale-section';

/** The same logic three ways: copied with `new`, injected, and injected but swapped. */
@Component({
  selector: 'app-create-service-demo',
  imports: [PriceTagNew, PriceTag, SaleSection],
  styleUrl: './create-service-demo.scss',
  templateUrl: './create-service-demo.html',
})
export default class CreateServiceDemo {
  protected readonly sale = signal(false);
}
