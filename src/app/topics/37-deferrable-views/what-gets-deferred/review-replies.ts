import { Component } from '@angular/core';

@Component({
  selector: 'app-review-replies',
  host: { 'data-state': 'content' },
  template: '<p class="state">Sarah: Agreed! · Alex: Battery?</p>',
})
export class ReviewReplies {}
