import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '@core/mock-api/mock-data';
import { exhaustMap, filter, finalize, retry, Subscription, takeWhile, tap, timer } from 'rxjs';

/** "Tell me when it's back in stock": ask the server every few seconds until it is. */
@Component({
  selector: 'app-stock-watcher',
  template: `
    <p class="line">
      <strong>{{ product()?.name ?? 'Bluetooth Speaker' }}</strong> ·
      <span class="stock">{{
        product() ? product()!.stock + ' in stock' : 'not checked yet'
      }}</span>
    </p>
    <p class="muted checks">Checks: {{ checks() }} · {{ watching() ? 'watching…' : 'stopped' }}</p>
    <div class="row">
      <button type="button" class="btn-primary" [disabled]="watching()" (click)="start()">
        Watch
      </button>
      <button type="button" class="btn-ghost" [disabled]="!watching()" (click)="stop()">
        Stop
      </button>
      <button type="button" class="btn-ghost" (click)="setStock(5)">Restock (another user)</button>
      <button type="button" class="btn-ghost" (click)="setStock(0)">Sell out</button>
    </div>
  `,
})
export class StockWatcher {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  /** Milliseconds between checks. */
  readonly every = input(2000);
  readonly productId = 3;

  readonly product = signal<Product | null>(null);
  readonly checks = signal(0);
  readonly watching = signal(false);
  private polling?: Subscription;

  start(): void {
    this.stop();
    this.watching.set(true);
    this.polling = timer(0, this.every())
      .pipe(
        filter(() => document.visibilityState === 'visible'), // no checks from a hidden tab
        // A check still running? Skip this tick instead of piling up requests
        exhaustMap(() =>
          this.http
            .get<Product>(`api/products/${this.productId}`)
            .pipe(retry({ count: 2, delay: 500 })),
        ),
        tap((product) => {
          this.checks.update((count) => count + 1);
          this.product.set(product);
        }),
        takeWhile((product) => product.stock === 0, true), // the answer with stock is the last
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.watching.set(false)),
      )
      .subscribe({ error: () => this.watching.set(false) });
  }

  stop(): void {
    this.polling?.unsubscribe();
  }

  /** What another user (or the warehouse) does on the server. */
  setStock(stock: number): void {
    this.http.patch(`api/products/${this.productId}`, { stock }).subscribe();
  }
}
