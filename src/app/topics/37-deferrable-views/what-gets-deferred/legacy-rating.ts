import { Component, NgModule } from '@angular/core';

// THE OLD WAY: a component declared in an NgModule (not standalone)

@Component({
  selector: 'app-legacy-rating',
  // eslint-disable-next-line @angular-eslint/prefer-standalone -- the lesson shows that NgModule components are never deferred
  standalone: false,
  host: { 'data-state': 'content' },
  template: '<p class="state">Rating: 4.8 / 5</p>',
})
export class LegacyRating {}

@NgModule({ declarations: [LegacyRating], exports: [LegacyRating] })
export class RatingModule {}
