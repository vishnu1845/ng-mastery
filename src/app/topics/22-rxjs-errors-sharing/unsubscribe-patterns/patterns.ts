import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Observable, of, Subject, switchMap, takeUntil } from 'rxjs';
import { FeedStats, priceFeed$ } from '../../17-rxjs-basics/subscribe-unsubscribe/price-feed';

// EVERY WIDGET USES THE SAME STREAM: a symbol, switched to a live price feed that never completes
function livePrice$(): Observable<number> {
  const stats = inject(FeedStats);
  return of('INFY').pipe(switchMap(() => priceFeed$(stats)));
}

const TEMPLATE = `<p class="price mono">₹{{ price() ?? '…' }}</p>`;
const STYLES = '.price { margin: 0; font-size: var(--fs-xl); }';

// ❌ 1. NO UNSUBSCRIBE
@Component({ selector: 'app-price-none', template: TEMPLATE, styles: STYLES })
export class PriceNone {
  protected readonly price = signal<number | null>(null);

  constructor() {
    livePrice$().subscribe((price) => this.price.set(price));
  }
}

// ✅ 2. MANUAL: keep the Subscription, unsubscribe on destroy
@Component({ selector: 'app-price-manual', template: TEMPLATE, styles: STYLES })
export class PriceManual {
  protected readonly price = signal<number | null>(null);

  constructor() {
    const subscription = livePrice$().subscribe((price) => this.price.set(price));
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}

// ✅ 3. TAKEUNTIL, LAST in the pipe (the classic pattern before Angular 16)
@Component({ selector: 'app-price-take-until', template: TEMPLATE, styles: STYLES })
export class PriceTakeUntil implements OnDestroy {
  protected readonly price = signal<number | null>(null);
  private readonly destroy$ = new Subject<void>();

  constructor() {
    const stats = inject(FeedStats);
    of('INFY')
      .pipe(
        switchMap(() => priceFeed$(stats)),
        takeUntil(this.destroy$),
      )
      .subscribe((price) => this.price.set(price));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

// ❌ 4. TAKEUNTIL BEFORE SWITCHMAP: it stops the outer stream, not the inner feed
@Component({ selector: 'app-price-take-until-early', template: TEMPLATE, styles: STYLES })
export class PriceTakeUntilEarly implements OnDestroy {
  protected readonly price = signal<number | null>(null);
  private readonly destroy$ = new Subject<void>();

  constructor() {
    const stats = inject(FeedStats);
    of('INFY')
      .pipe(
        takeUntil(this.destroy$),
        switchMap(() => priceFeed$(stats)),
      )
      .subscribe((price) => this.price.set(price));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

// ✅ 5. TAKEUNTILDESTROYED: the destroy$ is built in (in a field or the constructor)
@Component({ selector: 'app-price-destroyed', template: TEMPLATE, styles: STYLES })
export class PriceTakeUntilDestroyed {
  protected readonly price = signal<number | null>(null);

  constructor() {
    livePrice$()
      .pipe(takeUntilDestroyed())
      .subscribe((price) => this.price.set(price));
  }
}

// ✅ 6. THE ASYNC PIPE: the template subscribes and unsubscribes
@Component({
  imports: [AsyncPipe],
  selector: 'app-price-async',
  template: `<p class="price mono">₹{{ (price$ | async) ?? '…' }}</p>`,
  styles: STYLES,
})
export class PriceAsync {
  protected readonly price$ = livePrice$();
}

// ✅ 7. TOSIGNAL: a signal that unsubscribes when the component is destroyed
@Component({ selector: 'app-price-to-signal', template: TEMPLATE, styles: STYLES })
export class PriceToSignal {
  protected readonly price = toSignal(livePrice$(), { initialValue: null });
}
