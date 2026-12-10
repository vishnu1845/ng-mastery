import { Component } from '@angular/core';

/** A small deferred piece: photos from buyers. */
@Component({
  selector: 'app-review-photos',
  host: { 'data-state': 'content' },
  template: '<p class="state">📷 18 photos from buyers</p>',
})
export class ReviewPhotos {}
