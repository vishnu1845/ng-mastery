import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LocalCounter, SharedCounter } from './counters';

interface Product {
  id: number;
  name: string;
  price: number;
}

/** One page, four kinds of state. */
@Component({
  selector: 'app-shop-page',
  imports: [LocalCounter, SharedCounter],
  template: `
    <div class="sides">
      <div class="side box" data-testid="local">
        <h4 class="side-title">Local: a signal in each component</h4>
        @if (shown()) {
          <div class="row">
            <app-local-counter />
            <app-local-counter />
          </div>
        }
        <button type="button" class="btn-ghost" (click)="shown.set(!shown())">
          {{ shown() ? 'Hide' : 'Show' }} them
        </button>
        <p class="line muted">Each has its own count. Hide and show: back to 0.</p>
      </div>

      <div class="side box" data-testid="shared">
        <h4 class="side-title">Shared: a signal in a root service</h4>
        @if (shown()) {
          <div class="row">
            <app-shared-counter />
            <app-shared-counter />
          </div>
        }
        <p class="line muted">One count for both. It survives Hide and Show.</p>
      </div>

      <div class="side box" data-testid="url">
        <h4 class="side-title">URL: a query parameter</h4>
        <div class="row">
          <button type="button" class="btn-ghost" (click)="sortBy('name')">Sort by name</button>
          <button type="button" class="btn-ghost" (click)="sortBy('price')">Sort by price</button>
        </div>
        <p class="line">
          Sorted by <strong data-testid="sort">{{ sort() ?? 'name' }}</strong
          >. Reload the page or share the link: it stays.
        </p>
      </div>

      <div class="side box" data-testid="server">
        <h4 class="side-title">Server: data the app only borrows</h4>
        @if (products.isLoading()) {
          <p class="line muted">Loading…</p>
        } @else {
          <ol class="log">
            @for (product of sorted(); track product.id) {
              <li>{{ product.name }} · {{ product.price / 100 }}</li>
            }
          </ol>
        }
        <button type="button" class="btn-ghost" (click)="products.reload()">Fetch again</button>
      </div>
    </div>
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class ShopPage {
  private readonly router = inject(Router);

  // LOCAL to this page: whether the counters are on screen
  protected readonly shown = signal(true);

  // URL: ?sort=price, passed in by the routed page (withComponentInputBinding)
  readonly sort = input<string>();

  // SERVER: a copy of the server's products
  protected readonly products = httpResource<Product[]>(() => 'api/products?page=1&limit=4');

  protected readonly sorted = computed(() => {
    const list = [...(this.products.value() ?? [])];
    const key = this.sort() === 'price' ? 'price' : 'name';
    return list.sort((a, b) => (a[key] < b[key] ? -1 : 1));
  });

  protected sortBy(sort: string): void {
    void this.router.navigate([], { queryParams: { sort }, queryParamsHandling: 'merge' });
  }
}
