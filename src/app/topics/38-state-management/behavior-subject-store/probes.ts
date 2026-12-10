import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RxCartStore } from './rx-cart-store';

/** Values received after the component was destroyed, per component class. */
export const received = { leaky: 0, safe: 0 };

/** ❌ Subscribes and never unsubscribes. */
@Component({ selector: 'app-leaky-badge', template: '' })
export class LeakyBadge implements OnInit {
  private readonly cart = inject(RxCartStore);
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  ngOnInit(): void {
    this.cart.count$.subscribe(() => {
      if (this.destroyed) received.leaky++;
    });
  }
}

/** ✅ takeUntilDestroyed() ends the subscription with the component. */
@Component({ selector: 'app-safe-badge', template: '' })
export class SafeBadge {
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
    inject(RxCartStore)
      .count$.pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (this.destroyed) received.safe++;
      });
  }
}
