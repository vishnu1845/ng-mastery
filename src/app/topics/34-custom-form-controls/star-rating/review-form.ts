import { Component, inject, signal } from '@angular/core';
import {
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { StateTable } from '../../32-template-driven-forms/_shared/state-table';
import { StarRating } from '../_controls/star-rating';

// THE STAR RATING IN A REAL FORM: required (at least 1 star), plus the same control with ngModel
@Component({
  selector: 'app-review-form',
  imports: [ReactiveFormsModule, FormsModule, StarRating, FieldErrors, StateTable],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <div class="field">
        <span id="rv-rating-label">Your rating (reactive form)</span>
        <app-star-rating
          formControlName="rating"
          label="Your rating"
          aria-describedby="rv-rating-errors"
        />
        <app-field-errors
          id="rv-rating-errors"
          label="Rating"
          [errors]="form.controls.rating.errors"
          [show]="form.controls.rating.touched"
        />
      </div>
      <div class="field">
        <label for="rv-comment">Comment</label>
        <input id="rv-comment" formControlName="comment" />
      </div>
      <div class="form-actions">
        <button type="button" class="btn" (click)="form.controls.rating.setValue(4)">
          setValue(4)
        </button>
        <button type="button" class="btn" (click)="toggle()">
          {{ form.controls.rating.disabled ? 'enable()' : 'disable()' }}
        </button>
        <button type="button" class="btn" (click)="form.reset()">reset()</button>
      </div>
    </form>
    <app-state-table [control]="form.controls.rating" />

    <div class="field">
      <span>The same control with [(ngModel)] and a signal</span>
      <app-star-rating [(ngModel)]="stars" label="Rating with ngModel" />
      <p class="note mono">stars(): {{ stars() }}</p>
    </div>
  `,
})
export class ReviewForm {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly form = this.fb.group({
    rating: [0, Validators.min(1)], // 0 means "no stars yet"
    comment: '',
  });
  readonly stars = signal(2);

  toggle(): void {
    const rating = this.form.controls.rating;
    if (rating.disabled) rating.enable();
    else rating.disable();
  }
}
