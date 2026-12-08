import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { dateRange, matching } from './cross-field-validators';

// CROSS-FIELD: the validator goes on the group that holds both fields
@Component({
  selector: 'app-password-form',
  imports: [ReactiveFormsModule, JsonPipe, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <div class="field">
        <label for="pw-password">Password</label>
        <input id="pw-password" type="password" formControlName="password" />
      </div>
      <div class="field">
        <label for="pw-confirm">Confirm password</label>
        <input
          id="pw-confirm"
          type="password"
          formControlName="confirm"
          [attr.aria-invalid]="form.hasError('mismatch') && form.controls.confirm.touched"
          aria-describedby="pw-errors"
        />
        <app-field-errors
          id="pw-errors"
          label="Passwords"
          [errors]="form.errors"
          [show]="form.controls.confirm.touched"
        />
      </div>
      <fieldset class="form-group" formGroupName="trip">
        <legend>trip (dateRange is on this group)</legend>
        <div class="field">
          <label for="pw-from">From</label>
          <input id="pw-from" type="date" formControlName="from" />
        </div>
        <div class="field">
          <label for="pw-to">To</label>
          <input id="pw-to" type="date" formControlName="to" />
        </div>
        <app-field-errors id="pw-trip-errors" label="Dates" [errors]="form.controls.trip.errors" />
      </fieldset>
    </form>
    <pre class="live mono">
form.errors: {{ form.errors | json }}   confirm.errors: {{ form.controls.confirm.errors | json }}
trip.errors: {{ form.controls.trip.errors | json }}</pre>
  `,
})
export class PasswordForm {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group(
    {
      password: ['', Validators.required],
      confirm: ['', Validators.required],
      trip: this.fb.group({ from: '', to: '' }, { validators: dateRange }),
    },
    { validators: matching('password', 'confirm') },
  );
}
