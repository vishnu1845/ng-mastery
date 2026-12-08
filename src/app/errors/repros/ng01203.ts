import { Component, input, model } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { render, ReproPair } from './repro';

// BROKEN: a component with only an input
@Component({ selector: 'app-rating', template: '{{ value() }} stars' })
class Rating {
  readonly value = input(0);
}

@Component({
  selector: 'app-review',
  imports: [ReactiveFormsModule, Rating],
  template: '<form [formGroup]="form"><app-rating formControlName="rating" /></form>',
})
class Review {
  readonly form = new FormGroup({ rating: new FormControl(3) });
}

// FIXED: a value model makes it a form control (Angular 22)
@Component({ selector: 'app-rating-fixed', template: '{{ value() }} stars' })
class RatingFixed {
  readonly value = model(0);
}

@Component({
  selector: 'app-review-fixed',
  imports: [ReactiveFormsModule, RatingFixed],
  template: '<form [formGroup]="form"><app-rating-fixed formControlName="rating" /></form>',
})
class ReviewFixed {
  readonly form = new FormGroup({ rating: new FormControl(3) });
}

export default [
  { broken: (env) => render(Review, env), fixed: (env) => render(ReviewFixed, env) },
] satisfies ReproPair[];
