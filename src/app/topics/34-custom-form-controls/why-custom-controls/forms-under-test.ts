import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { StarRating } from '../_controls/star-rating';
import { ModelRating, PlainRating } from './ratings';

/** One rating control, bound with formControlName. */
function ratingForm() {
  return new FormGroup({ rating: new FormControl(3) });
}

@Component({
  selector: 'app-with-plain',
  imports: [ReactiveFormsModule, PlainRating],
  template: `<form [formGroup]="form"><app-plain-rating formControlName="rating" /></form>`,
})
export class WithPlain {
  readonly form = ratingForm();
}

@Component({
  selector: 'app-with-cva',
  imports: [ReactiveFormsModule, StarRating],
  template: `<form [formGroup]="form"><app-star-rating formControlName="rating" /></form>`,
})
export class WithCva {
  readonly form = ratingForm();
}

@Component({
  selector: 'app-with-model',
  imports: [ReactiveFormsModule, ModelRating],
  template: `<form [formGroup]="form"><app-model-rating formControlName="rating" /></form>`,
})
export class WithModel {
  readonly form = ratingForm();
}

// THE BUILT-IN ACCESSORS: one per kind of native element
@Component({
  selector: 'app-native-fields',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <input id="nf-text" formControlName="text" />
      <input id="nf-number" type="number" formControlName="number" />
      <input id="nf-range" type="range" formControlName="range" />
      <input id="nf-check" type="checkbox" formControlName="check" />
      <input id="nf-radio-a" type="radio" value="a" formControlName="radio" />
      <select id="nf-select" formControlName="select">
        <option [ngValue]="1">one</option>
        <option [ngValue]="2">two</option>
      </select>
    </form>
  `,
})
export class NativeFields {
  readonly form = new FormGroup({
    text: new FormControl<unknown>(''),
    number: new FormControl<unknown>(null),
    range: new FormControl<unknown>(50),
    check: new FormControl<unknown>(false),
    radio: new FormControl<unknown>(null),
    select: new FormControl<unknown>(1),
  });
}
