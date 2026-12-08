import { Component, input, model } from '@angular/core';

// NOT A FORM CONTROL: just an input, forms can't talk to it
@Component({
  selector: 'app-plain-rating',
  template: `<span class="mono">{{ '★'.repeat(value()) }}</span>`,
})
export class PlainRating {
  readonly value = input(0);
}

// A FORM CONTROL THE ANGULAR 22 WAY: a value model is enough (no ControlValueAccessor)
@Component({
  selector: 'app-model-rating',
  template: `
    @for (star of [1, 2, 3, 4, 5]; track star) {
      <button
        type="button"
        class="star"
        [attr.aria-label]="star + ' stars'"
        (click)="value.set(star)"
      >
        {{ star <= value() ? '★' : '☆' }}
      </button>
    }
  `,
  styles: `
    .star {
      border: 0;
      background: none;
      color: var(--warning);
      font-size: 1.5rem;
      cursor: pointer;
    }
  `,
})
export class ModelRating {
  readonly value = model(0);
}
