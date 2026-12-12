import { HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { Component, inject, Injectable, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';
import { debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs';
import { createCacheInterceptor } from './cache-interceptor';
import { ProductApi } from './product-api';

/** The requests that really went out (cache hits never get here). */
@Injectable({ providedIn: 'root' })
export class RequestLog {
  readonly lines = signal<string[]>([]);

  add(line: string): void {
    this.lines.update((lines) => [...lines.slice(-5), line]);
  }
}

const logRequests: HttpInterceptorFn = (req, next) => {
  inject(RequestLog).add(`${req.method} ${req.urlWithParams}`);
  return next(req);
};

/** This lesson's HttpClient (route providers): the cache first, then the log, then the fake API. */
export const searchHttp = provideHttpClient(
  withInterceptors([createCacheInterceptor().interceptor, logRequests, mockApiInterceptor]),
);

/** Search as you type: debounce, skip repeats, cancel old requests, and cache the answers. */
@Component({
  selector: 'app-product-search',
  providers: [ProductApi],
  template: `
    <label class="field">
      <span>Search products</span>
      <input type="search" [value]="query()" (input)="type($event)" placeholder="Try: phone" />
    </label>
    <ul class="log" data-testid="results">
      @for (product of results(); track product.id) {
        <li>{{ product.name }}</li>
      } @empty {
        <li class="muted">No products.</li>
      }
    </ul>
    <p class="line muted">
      Requests that really went out ({{ log.lines().length }}, newest last). Type, delete, type the
      same word again: the cache answers.
    </p>
    <ul class="log" data-testid="requests">
      @for (line of log.lines(); track $index) {
        <li>{{ line }}</li>
      }
    </ul>
  `,
  styleUrl: '../_shared/perf-lesson.scss',
})
export class ProductSearch {
  private readonly api = inject(ProductApi);
  protected readonly log = inject(RequestLog);
  protected readonly query = signal('');

  protected readonly results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300), // wait until the typing stops
      map((query) => query.trim().toLowerCase()),
      distinctUntilChanged(), // "phone" → "phon" → "phone" in 300 ms is no change
      switchMap((query) =>
        this.api.list(`api/products?page=1&limit=4&delay=200&q=${encodeURIComponent(query)}`),
      ),
    ),
    { initialValue: [] },
  );

  protected type(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
