import { Component } from '@angular/core';
import { brokenNetwork } from '../../37-deferrable-views/_shared/network';

// A STALE CHUNK: after a new deploy the old file is gone, so importing this file fails
brokenNetwork();

/** Never shown in a production build: its chunk always fails to load. */
@Component({
  selector: 'app-stale-reviews',
  template: '<p class="line">5 stars from Sanji</p>',
})
export class StaleReviews {}
