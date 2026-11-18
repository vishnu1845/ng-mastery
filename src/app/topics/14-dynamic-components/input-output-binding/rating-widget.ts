import { Component, Input, input, model, output } from '@angular/core';

/** A widget with a signal input, a model, an output, and one old decorator input. */
@Component({
  selector: 'app-rating-widget',
  styleUrl: './rating-widget.scss',
  template: `
    <p class="label">{{ label() }}</p>
    <div class="stars">
      @for (star of [1, 2, 3, 4, 5]; track star) {
        <button
          type="button"
          [attr.aria-label]="star + ' stars'"
          [class.on]="star <= value()"
          (click)="value.set(star)"
        >
          ★
        </button>
      }
    </div>
    <p class="note">note: {{ note }}</p>
    <button type="button" (click)="submitted.emit(value())">Submit</button>
  `,
})
export class RatingWidget {
  readonly label = input('Rate it');
  readonly value = model(3);
  readonly submitted = output<number>();
  @Input() note = 'none';
}
