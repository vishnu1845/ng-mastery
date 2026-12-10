import { Component } from '@angular/core';
import { ReviewReplies } from './review-replies';

/** A deferred component with its own @defer inside: a nested block. */
@Component({
  selector: 'app-review-list',
  imports: [ReviewReplies],
  host: { 'data-state': 'content' },
  template: `
    <p class="state">Alice: "Great phone." · 2 replies</p>
    @defer (on interaction) {
      <app-review-replies />
    } @placeholder {
      <button type="button" class="replies" data-state="placeholder">Show replies</button>
    }
  `,
})
export class ReviewList {}
