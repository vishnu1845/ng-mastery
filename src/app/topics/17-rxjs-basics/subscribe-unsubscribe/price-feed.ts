import { Component, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * DEMO ONLY: counts the live price feeds, so the page can show a leak.
 * Provided by the demo, so leaving the page stops every feed, even leaked ones.
 */
@Injectable()
export class FeedStats {
  readonly active = signal(0);
  readonly ticks = signal(0);
  private readonly stops = new Set<() => void>();

  constructor() {
    // DEMO CLEANUP: stop the leaked feeds when you leave the page
    inject(DestroyRef).onDestroy(() => this.stopAll());
  }

  started(stop: () => void): void {
    this.stops.add(stop);
    this.active.update((count) => count + 1);
  }

  stopped(stop: () => void): void {
    this.stops.delete(stop);
    this.active.update((count) => count - 1);
  }

  stopAll(): void {
    for (const stop of [...this.stops]) stop();
    this.ticks.set(0);
  }
}

/** A live price that changes every 500 ms. It never completes. */
export function priceFeed$(stats: FeedStats): Observable<number> {
  return new Observable<number>((subscriber) => {
    let price = 2450;
    const id = setInterval(() => {
      price += Math.round(Math.random() * 20 - 10);
      stats.ticks.update((ticks) => ticks + 1);
      subscriber.next(price);
    }, 500);

    const stop = () => {
      clearInterval(id);
      stats.stopped(stop);
    };
    stats.started(stop);
    return stop; // the teardown
  });
}

const PRICE_STYLES = '.price { margin: 0; font-size: var(--fs-xl); }';

// ❌ NEVER UNSUBSCRIBES: the feed keeps running after the widget is destroyed
@Component({
  selector: 'app-leaky-price',
  template: `<p class="price mono">₹{{ price() ?? '…' }}</p>`,
  styles: PRICE_STYLES,
})
export class LeakyPrice {
  protected readonly price = signal<number | null>(null);

  constructor() {
    priceFeed$(inject(FeedStats)).subscribe((price) => this.price.set(price));
  }
}

// ✅ UNSUBSCRIBES WHEN DESTROYED
@Component({
  selector: 'app-clean-price',
  template: `<p class="price mono">₹{{ price() ?? '…' }}</p>`,
  styles: PRICE_STYLES,
})
export class CleanPrice {
  protected readonly price = signal<number | null>(null);

  constructor() {
    const subscription = priceFeed$(inject(FeedStats)).subscribe((price) => this.price.set(price));
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}
