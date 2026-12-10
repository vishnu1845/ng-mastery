import { Component, viewChild } from '@angular/core';
import { DealCard } from './deal-card';
import { Glow } from './glow';
import { RatingModule } from './legacy-rating';
import { MiniMap } from './mini-map';
import { PriceTag } from './price-tag';
import { ReviewList } from './review-list';
import { SalesChart } from './sales-chart';
import { ShoutPipe } from './shout-pipe';
import { StockBadge } from './stock-badge';

// ONE RULE PER HOST: each block waits for a click, so the downloads can be counted

/** ✅ Used only inside the block: its own chunk. */
@Component({
  selector: 'app-inside-only',
  imports: [SalesChart],
  template: `
    @defer (on interaction) {
      <app-sales-chart />
    } @placeholder {
      <button type="button" data-state="placeholder">Sales</button>
    }
  `,
})
export class InsideOnly {}

/** ❌ Also used outside the block, in the same template: loaded with the page. */
@Component({
  selector: 'app-also-outside',
  imports: [MiniMap],
  template: `
    <app-mini-map class="outside" />
    @defer (on interaction) {
      <app-mini-map />
    } @placeholder {
      <button type="button" data-state="placeholder">Map</button>
    }
  `,
})
export class AlsoOutside {}

/** ❌ Also used in the class (a viewChild query by type): loaded with the page. */
@Component({
  selector: 'app-in-class',
  imports: [PriceTag],
  template: `
    @defer (on interaction) {
      <app-price-tag />
    } @placeholder {
      <button type="button" data-state="placeholder">Price</button>
    }
  `,
})
export class InClass {
  readonly tag = viewChild(PriceTag);
}

/** ❌ Only in this block, but stock-banner.ts imports it the normal way, and that file is eager. */
@Component({
  selector: 'app-imported-elsewhere',
  imports: [StockBadge],
  template: `
    @defer (on interaction) {
      <app-stock-badge />
    } @placeholder {
      <button type="button" data-state="placeholder">Stock</button>
    }
  `,
})
export class ImportedElsewhere {}

/** ✅ A component, a directive and a pipe from three files, all only in the block. */
@Component({
  selector: 'app-three-deps',
  imports: [DealCard, Glow, ShoutPipe],
  template: `
    @defer (on interaction) {
      <app-deal-card appGlow [label]="'half price' | shout" />
    } @placeholder {
      <button type="button" data-state="placeholder">Deal</button>
    }
  `,
})
export class ThreeDeps {}

/** ✅ A deferred component with its own @defer inside. */
@Component({
  selector: 'app-nested',
  imports: [ReviewList],
  template: `
    @defer (on interaction) {
      <app-review-list />
    } @placeholder {
      <button type="button" data-state="placeholder">Reviews</button>
    }
  `,
})
export class Nested {}

/** ❌ Declared in an NgModule (standalone: false): can't be deferred. */
@Component({
  selector: 'app-from-module',
  imports: [RatingModule],
  template: `
    @defer (on interaction) {
      <app-legacy-rating />
    } @placeholder {
      <button type="button" data-state="placeholder">Rating</button>
    }
  `,
})
export class FromModule {}
