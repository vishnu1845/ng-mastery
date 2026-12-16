import { HttpClient } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Product } from '@core/mock-api/mock-data';
import { firstValueFrom } from 'rxjs';
import { START_ON_RENDER } from '../_shared/scenario-api';

/** Infinite scroll: when the marker under the list comes into view, the next page loads. */
@Component({
  selector: 'app-infinite-products',
  template: `
    <div class="scroller" #scroller>
      <ul class="items">
        @for (product of items(); track product.id) {
          <li>{{ product.id }}. {{ product.name }}</li>
        }
      </ul>
      <p class="muted marker" #marker>
        {{ done() ? 'That was everything (' + items().length + ')' : loading() ? 'Loading…' : '' }}
      </p>
    </div>
    <p class="muted requests">Pages loaded: {{ pagesLoaded() }}</p>
  `,
  styles: `
    .scroller {
      max-height: 9rem;
      overflow: auto;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: var(--space-2);
    }
    .items {
      display: grid;
      gap: var(--space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .marker {
      min-height: 1.5rem;
      margin: var(--space-2) 0 0;
    }
  `,
})
export class InfiniteProducts {
  private readonly http = inject(HttpClient);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly marker = viewChild.required<ElementRef<HTMLElement>>('marker');

  readonly size = 4;
  readonly items = signal<Product[]>([]);
  readonly total = signal<number | null>(null);
  readonly loading = signal(false);
  readonly done = computed(() => this.total() !== null && this.items().length >= this.total()!);
  readonly pagesLoaded = signal(0);
  private observer?: IntersectionObserver;

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (!inject(START_ON_RENDER)) return; // the measured cases call loadMore() themselves
    afterNextRender(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) void this.loadMore();
        },
        { root: this.scroller().nativeElement, rootMargin: '40px' },
      );
      this.observer.observe(this.marker().nativeElement);
      destroyRef.onDestroy(() => this.observer?.disconnect());
    });
  }

  async loadMore(): Promise<void> {
    if (this.loading() || this.done()) return; // one request at a time, none after the end
    this.loading.set(true);
    try {
      const response = await firstValueFrom(
        this.http.get<Product[]>('api/products', {
          params: { page: this.pagesLoaded() + 1, limit: this.size },
          observe: 'response',
        }),
      );
      this.pagesLoaded.update((count) => count + 1);
      this.items.update((list) => [...list, ...(response.body ?? [])]);
      this.total.set(Number(response.headers.get('X-Total-Count')));
    } finally {
      this.loading.set(false);
    }
    // The observer reports changes only: if the marker is still in view, look again
    const marker = this.marker().nativeElement;
    this.observer?.unobserve(marker);
    this.observer?.observe(marker);
  }
}
