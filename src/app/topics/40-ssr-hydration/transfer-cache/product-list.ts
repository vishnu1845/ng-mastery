import { httpResource } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { ApplicationRef, Component, inject, PLATFORM_ID, signal } from '@angular/core';
import { Product } from '@core/mock-api/mock-data';
import { CountingBackend } from './counting-backend';

const URL = 'api/products?page=1&limit=3';

/** Products from the API. The server fetches them; the browser gets them from the transfer cache. */
@Component({
  selector: 'app-product-list',
  template: `
    <div class="page-box">
      <p class="line" data-testid="products">
        {{ products.hasValue() ? names() : 'Loading…' }}
      </p>
      <p class="line" data-testid="uncached">
        Without the cache:
        {{ uncached.hasValue() ? uncached.value().length + ' products' : 'Loading…' }}
      </p>
      <p class="line mono">
        Backend calls here: <span data-testid="calls">{{ backend.calls() }}</span> · App stable:
        <span data-testid="stable">{{ stable() ? 'yes' : 'no' }}</span>
      </p>
      <button type="button" data-testid="reload" (click)="products.reload()">Load again</button>
    </div>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class ProductList {
  protected readonly backend = inject(CountingBackend);
  // The transfer cache answers until the app is stable for the first time
  protected readonly stable = signal(false);
  protected readonly products = httpResource<Product[]>(() => URL);
  // OPT OUT: this request is made again in the browser
  protected readonly uncached = httpResource<Product[]>(() => ({
    url: 'api/products?page=2&limit=3',
    transferCache: false,
  }));

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      inject(ApplicationRef)
        .whenStable()
        .then(() => this.stable.set(true));
    }
  }

  protected names(): string {
    return (this.products.value() ?? []).map((product) => product.name).join(', ');
  }
}
