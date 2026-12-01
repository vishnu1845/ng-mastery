import { httpResource } from '@angular/common/http';
import { Component, computed, input, numberAttribute } from '@angular/core';
import { Product } from '@core/mock-api/mock-data';

/** A product list whose filters come from the query string: ?category=audio&page=2 */
@Component({
  selector: 'app-product-list',
  template: `
    <p class="param mono">
      category = <strong class="category-value">{{ show(category()) }}</strong> · page =
      <strong class="page-value">{{ page() }}</strong>
    </p>
    <ul class="products">
      @for (product of products.value(); track product.id) {
        <li>{{ product.name }}</li>
      } @empty {
        <li class="muted">{{ products.isLoading() ? 'Loading…' : 'No products on this page' }}</li>
      }
    </ul>
    <p class="muted total">{{ total() }} products match</p>
  `,
})
export class ProductList {
  // QUERY PARAMS, bound by name (withComponentInputBinding)
  readonly category = input<string>();
  readonly page = input(1, { transform: (value: unknown) => numberAttribute(value, 1) });

  protected readonly products = httpResource<Product[]>(
    () => ({
      url: 'api/products',
      params: {
        ...(this.category() ? { category: this.category()! } : {}),
        page: this.page(),
        limit: 3,
      },
    }),
    { defaultValue: [] },
  );
  protected readonly total = computed(() => this.products.headers()?.get('X-Total-Count') ?? '…');

  protected show(value: string | undefined): string {
    return value === undefined ? 'undefined' : `"${value}"`;
  }
}
