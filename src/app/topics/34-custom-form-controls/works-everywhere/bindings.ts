import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { disabled, form, FormField } from '@angular/forms/signals';
import { StarRating } from '../_controls/star-rating';
import { ToggleSwitch } from '../_controls/toggle-switch';

// THE STAR RATING (ControlValueAccessor) WITH ALL FOUR FORMS APIS

@Component({
  selector: 'app-stars-form-control',
  imports: [ReactiveFormsModule, StarRating],
  template: `<app-star-rating [formControl]="rating" />`,
})
export class StarsFormControl {
  readonly rating = new FormControl(2);
  read = () => this.rating.value;
  write = (value: number) => this.rating.setValue(value);
  disable = () => this.rating.disable();
}

@Component({
  selector: 'app-stars-form-control-name',
  imports: [ReactiveFormsModule, StarRating],
  template: `<form [formGroup]="form"><app-star-rating formControlName="rating" /></form>`,
})
export class StarsFormControlName {
  readonly form = new FormGroup({ rating: new FormControl(2) });
  read = () => this.form.controls.rating.value;
  write = (value: number) => this.form.controls.rating.setValue(value);
  disable = () => this.form.controls.rating.disable();
}

@Component({
  selector: 'app-stars-ng-model',
  imports: [FormsModule, StarRating],
  template: `<app-star-rating [(ngModel)]="rating" [disabled]="off()" />`,
})
export class StarsNgModel {
  readonly rating = signal(2);
  readonly off = signal(false);
  read = () => this.rating();
  write = (value: number) => this.rating.set(value);
  disable = () => this.off.set(true);
}

@Component({
  selector: 'app-stars-form-field',
  imports: [FormField, StarRating],
  template: `<app-star-rating [formField]="review.rating" />`,
})
export class StarsFormField {
  readonly model = signal({ rating: 2 });
  readonly off = signal(false);
  readonly review = form(this.model, (path) => disabled(path.rating, () => this.off())); // a rule (topic 35)
  read = () => this.model().rating;
  write = (value: number) => this.model.set({ rating: value });
  disable = () => this.off.set(true);
}

// THE TOGGLE SWITCH (checked = model(), no ControlValueAccessor) WITH ALL FOUR

@Component({
  selector: 'app-switch-form-control',
  imports: [ReactiveFormsModule, ToggleSwitch],
  template: `<app-toggle-switch [formControl]="on">On</app-toggle-switch>`,
})
export class SwitchFormControl {
  readonly on = new FormControl(false);
  read = () => this.on.value;
  write = (value: boolean) => this.on.setValue(value);
  disable = () => this.on.disable();
}

@Component({
  selector: 'app-switch-form-control-name',
  imports: [ReactiveFormsModule, ToggleSwitch],
  template: `<form [formGroup]="form">
    <app-toggle-switch formControlName="on">On</app-toggle-switch>
  </form>`,
})
export class SwitchFormControlName {
  readonly form = new FormGroup({ on: new FormControl(false) });
  read = () => this.form.controls.on.value;
  write = (value: boolean) => this.form.controls.on.setValue(value);
  disable = () => this.form.controls.on.disable();
}

@Component({
  selector: 'app-switch-ng-model',
  imports: [FormsModule, ToggleSwitch],
  template: `<app-toggle-switch [(ngModel)]="on" [disabled]="off()">On</app-toggle-switch>`,
})
export class SwitchNgModel {
  readonly on = signal(false);
  readonly off = signal(false);
  read = () => this.on();
  write = (value: boolean) => this.on.set(value);
  disable = () => this.off.set(true);
}

@Component({
  selector: 'app-switch-form-field',
  imports: [FormField, ToggleSwitch],
  template: `<app-toggle-switch [formField]="settings.on">On</app-toggle-switch>`,
})
export class SwitchFormField {
  readonly model = signal({ on: false });
  readonly off = signal(false);
  readonly settings = form(this.model, (path) => disabled(path.on, () => this.off()));
  read = () => this.model().on;
  write = (value: boolean) => this.model.set({ on: value });
  disable = () => this.off.set(true);
}
