import { Component } from '@angular/core';
import { StaleReviews } from './stale-reviews';

/** The reviews load on demand; if their chunk is gone, @error offers a page reload. */
@Component({
  selector: 'app-reviews',
  imports: [StaleReviews],
  template: `
    @defer (on interaction) {
      <app-stale-reviews />
    } @placeholder {
      <button type="button">Show reviews</button>
    } @loading {
      <p class="line">Loading reviews…</p>
    } @error {
      <div class="callout" data-state="error">
        <p class="line">The reviews could not load. A new version of the site may be out.</p>
        <button type="button" (click)="reload()">Reload the page</button>
      </div>
    }
  `,
})
export class Reviews {
  protected reload(): void {
    location.reload();
  }
}
