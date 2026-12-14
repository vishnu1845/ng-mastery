import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

/** A page of a shop that is deployed under a sub-folder. Its links must include the folder. */
@Component({
  selector: 'app-shop-links',
  imports: [RouterLink],
  template: `
    <a routerLink="/cart">Cart</a>
    <a routerLink="/products/42">Ramen bowl</a>
    <p class="external">{{ location.prepareExternalUrl('/cart') }}</p>
  `,
})
export class ShopLinks {
  protected readonly location = inject(Location);
}
