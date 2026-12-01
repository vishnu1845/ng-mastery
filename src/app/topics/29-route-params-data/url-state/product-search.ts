import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Product } from '@core/mock-api/mock-data';

const PAGE_SIZE = 2;

/**
 * A search page whose whole state lives in the URL: ?q=phone&category=phones&page=2.
 * The inputs come from the URL; every change goes back into the URL; the list follows.
 */
@Component({
  selector: 'app-product-search',
  templateUrl: './product-search.html',
  styleUrl: './product-search.scss',
})
export class ProductSearch {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // STATE: read from the URL
  readonly q = input('', { transform: (value: string | undefined) => value ?? '' });
  readonly category = input('', { transform: (value: string | undefined) => value ?? '' });
  readonly page = input(1, { transform: (value: unknown) => numberAttribute(value, 1) });

  protected readonly categories = ['audio', 'laptops', 'phones', 'wearables'];

  // DATA: follows the state
  protected readonly products = httpResource<Product[]>(
    () => ({
      url: 'api/products',
      params: {
        ...(this.q() ? { q: this.q() } : {}),
        ...(this.category() ? { category: this.category() } : {}),
        page: this.page(),
        limit: PAGE_SIZE,
      },
    }),
    { defaultValue: [] },
  );
  protected readonly total = computed(() =>
    Number(this.products.headers()?.get('X-Total-Count') ?? 0),
  );
  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));

  // CHANGES: go into the URL. Typing replaces the history entry; filters and pages add one.
  protected search(q: string): void {
    this.update({ q: q || null, page: null }, true);
  }

  protected filter(category: string): void {
    this.update({ category: category || null, page: null });
  }

  protected goToPage(page: number): void {
    this.update({ page: page === 1 ? null : page });
  }

  private update(queryParams: Params, replaceUrl = false): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }
}
