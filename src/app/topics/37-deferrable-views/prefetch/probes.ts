import { Component, injectAsync, onIdle, signal } from '@angular/core';
import { DeliverySlots } from './delivery-slots';
import { GiftOptions } from './gift-options';
import { ReturnPolicy } from './return-policy';
import { ShareMenu } from './share-menu';
import { SizeGuide } from './size-guide';

// SMALL HOSTS for the measured cases, one slow chunk each

/** No prefetch: the download starts with the click. */
@Component({
  selector: 'app-no-prefetch',
  imports: [ShareMenu],
  template: `
    @defer (on interaction) {
      <app-share-menu />
    } @placeholder {
      <button type="button" data-state="placeholder">Share</button>
    } @loading {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class NoPrefetch {}

/** Downloads when the browser is idle, shows on the click. */
@Component({
  selector: 'app-idle-prefetch',
  imports: [GiftOptions],
  template: `
    @defer (on interaction; prefetch on idle) {
      <app-gift-options />
    } @placeholder {
      <button type="button" data-state="placeholder">Gift options</button>
    } @loading {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class IdlePrefetch {}

/** Downloads on hover, shows on the click. */
@Component({
  selector: 'app-hover-prefetch',
  imports: [SizeGuide],
  template: `
    @defer (on interaction; prefetch on hover) {
      <app-size-guide />
    } @placeholder {
      <button type="button" data-state="placeholder">Size guide</button>
    } @loading {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class HoverPrefetch {}

/** Downloads when a condition turns true. */
@Component({
  selector: 'app-when-prefetch',
  imports: [DeliverySlots],
  template: `
    @defer (on interaction; prefetch when likely()) {
      <app-delivery-slots />
    } @placeholder {
      <button type="button" data-state="placeholder">Delivery slots</button>
    }
  `,
})
export class WhenPrefetch {
  readonly likely = signal(false);
}

/** Downloads at once; the reader clicks while the download is still running. */
@Component({
  selector: 'app-early-click',
  imports: [ReturnPolicy],
  template: `
    @defer (on interaction; prefetch on immediate) {
      <app-return-policy />
    } @placeholder {
      <button type="button" data-state="placeholder">Returns</button>
    } @loading {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class EarlyClick {}

/** The same idea for a service: injectAsync() with a prefetch trigger (new in v22). */
@Component({ selector: 'app-prefetched-checkout', template: '' })
export class PrefetchedCheckout {
  readonly formatter = injectAsync(
    () => import('./price-formatter').then((m) => m.PriceFormatter),
    {
      prefetch: onIdle,
    },
  );
}

/** injectAsync() with no prefetch: the download starts with the first call. */
@Component({ selector: 'app-plain-checkout', template: '' })
export class PlainCheckout {
  readonly tax = injectAsync(() => import('./tax-calculator').then((m) => m.TaxCalculator));
}
