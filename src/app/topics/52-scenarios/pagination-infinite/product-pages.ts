import { httpResource } from '@angular/common/http';
import { Component, computed, linkedSignal, signal } from '@angular/core';
import { Product } from '@core/mock-api/mock-data';

/** Numbered pages: the server sends one page and the total count in a header. */
@Component({
  selector: 'app-product-pages',
  template: `
    <ul class="items" [class.loading]="products.isLoading()">
      @for (product of products.value() ?? []; track product.id) {
        <li>
          {{ product.name }} <span class="muted">· {{ product.category }}</span>
        </li>
      } @empty {
        <li class="muted">{{ products.isLoading() ? 'Loading…' : 'No products' }}</li>
      }
    </ul>
    <nav class="row pages" aria-label="Product pages">
      <button
        type="button"
        class="btn-ghost"
        [disabled]="page() === 1"
        (click)="page.set(page() - 1)"
      >
        Previous
      </button>
      @for (number of numbers(); track number) {
        <button
          type="button"
          class="btn-ghost"
          [attr.aria-current]="number === page() ? 'page' : null"
          (click)="page.set(number)"
        >
          {{ number }}
        </button>
      }
      <button
        type="button"
        class="btn-ghost"
        [disabled]="page() >= pages()"
        (click)="page.set(page() + 1)"
      >
        Next
      </button>
    </nav>
    <p class="muted summary">Page {{ page() }} of {{ pages() }} · {{ total() }} products</p>
  `,
  styles: `
    .items {
      display: grid;
      gap: var(--space-1);
      min-height: 7rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .loading {
      opacity: 0.5;
    }
    [aria-current='page'] {
      border-color: var(--accent);
      color: var(--accent);
    }
  `,
})
export class ProductPages {
  readonly size = 4;
  readonly page = signal(1);

  readonly products = httpResource<Product[]>(() => ({
    url: 'api/products',
    params: { page: this.page(), limit: this.size },
  }));

  /** The last total the server sent: kept while the next page loads, so the buttons stay. */
  readonly total = linkedSignal<string | null | undefined, number>({
    source: () => this.products.headers()?.get('X-Total-Count'),
    computation: (header, previous) => (header ? Number(header) : (previous?.value ?? 0)),
  });

  readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.size)));
  readonly numbers = computed(() => Array.from({ length: this.pages() }, (_, index) => index + 1));
}
