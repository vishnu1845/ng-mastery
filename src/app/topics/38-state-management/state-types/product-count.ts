import { httpResource } from '@angular/common/http';
import { Component, inject, Service } from '@angular/core';

interface Product {
  id: number;
  name: string;
}

// SERVER STATE: the products belong to the server; the app only keeps a copy

/** Each copy of this component fetches the list for itself. */
@Component({
  selector: 'app-own-product-count',
  template: '{{ products.value()?.length ?? "…" }} products',
})
export class OwnProductCount {
  protected readonly products = httpResource<Product[]>(() => 'api/products');
}

/** One copy of the list, fetched once and shared. */
@Service()
export class ProductCache {
  readonly products = httpResource<Product[]>(() => 'api/products');
}

@Component({
  selector: 'app-cached-product-count',
  template: '{{ cache.products.value()?.length ?? "…" }} products',
})
export class CachedProductCount {
  protected readonly cache = inject(ProductCache);
}
