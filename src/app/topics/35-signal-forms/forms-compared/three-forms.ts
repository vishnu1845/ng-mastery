import { Component, inject, signal, viewChild } from '@angular/core';
import {
  FormsModule,
  NgForm,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { disabled, email, form, FormField, required } from '@angular/forms/signals';

// THE SAME FORM THREE WAYS: email (required, email) and a nickname that is disabled

// TEMPLATE-DRIVEN
@Component({
  selector: 'app-td-version',
  imports: [FormsModule],
  template: `
    <form #f="ngForm">
      <input name="email" ngModel required email aria-label="Email" />
      <input name="nickname" [ngModel]="'Kyuubi'" [disabled]="true" aria-label="Nickname" />
    </form>
  `,
})
export class TdVersion {
  readonly ngForm = viewChild.required(NgForm);
  value = () => this.ngForm().value;
  emailErrors = () => this.ngForm().form.get('email')?.errors;
  reset = () => this.ngForm().resetForm();
}

// REACTIVE
@Component({
  selector: 'app-reactive-version',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <input formControlName="email" aria-label="Email" />
      <input formControlName="nickname" aria-label="Nickname" />
    </form>
  `,
})
export class ReactiveVersion {
  readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    nickname: [{ value: 'Kyuubi', disabled: true }],
  });
  value = () => this.form.value;
  emailErrors = () => this.form.controls.email.errors;
  reset = () => this.form.reset();
}

// SIGNAL FORMS
@Component({
  selector: 'app-signal-version',
  imports: [FormField],
  template: `
    <form>
      <input [formField]="profile.email" aria-label="Email" />
      <input [formField]="profile.nickname" aria-label="Nickname" />
    </form>
  `,
})
export class SignalVersion {
  readonly model = signal({ email: '', nickname: 'Kyuubi' });
  readonly profile = form(this.model, (path) => {
    required(path.email);
    email(path.email);
    disabled(path.nickname);
  });
  value = () => this.profile().value();
  emailErrors = () =>
    this.profile
      .email()
      .errors()
      .map(({ kind }) => ({ kind }));
  reset = () => this.profile().reset();
}
