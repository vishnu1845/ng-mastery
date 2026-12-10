import { Component } from '@angular/core';

/** A small deferred piece: what reviewers liked. */
@Component({
  selector: 'app-review-summary',
  host: { 'data-state': 'content' },
  template: '<p class="state">Reviewers like the sound and the build. Some find it loud.</p>',
})
export class ReviewSummary {}
