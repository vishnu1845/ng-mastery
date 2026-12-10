import { Component } from '@angular/core';

/** A small deferred piece: the average rating. */
@Component({
  selector: 'app-review-stars',
  host: { 'data-state': 'content' },
  template: '<p class="state">★★★★☆ 4.6 from 212 reviews</p>',
})
export class ReviewStars {}
