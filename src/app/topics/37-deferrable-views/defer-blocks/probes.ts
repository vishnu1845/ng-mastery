import { Component } from '@angular/core';
import { ReviewPhotos } from './review-photos';
import { ReviewStars } from './review-stars';
import { ReviewSummary } from './review-summary';

// SMALL HOSTS for the measured cases: each one defers its own component, so each has its own chunk

/** No trigger and no @placeholder: the defaults. */
@Component({
  selector: 'app-idle-stars',
  imports: [ReviewStars],
  template: `
    @defer {
      <app-review-stars />
    }
  `,
})
export class IdleStars {}

/** Loads on a click or a key press on the placeholder. */
@Component({
  selector: 'app-click-summary',
  imports: [ReviewSummary],
  template: `
    @defer (on interaction) {
      <app-review-summary />
    } @placeholder {
      <button type="button" data-state="placeholder">Show the summary</button>
    }
  `,
})
export class ClickSummary {}

/** Mounted twice by one case: does the second copy download anything? */
@Component({
  selector: 'app-click-photos',
  imports: [ReviewPhotos],
  template: `
    @defer (on interaction) {
      <app-review-photos />
    } @placeholder {
      <button type="button" data-state="placeholder">Show photos</button>
    }
  `,
})
export class ClickPhotos {}
