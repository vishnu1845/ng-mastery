import { JsonPipe } from '@angular/common';
import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';

// CHANGING VALIDATORS AT RUNTIME: a company field that becomes required when the account is a business
@Component({
  selector: 'app-business-form',
  imports: [ReactiveFormsModule, JsonPipe, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <label class="toggle">
        <input type="checkbox" formControlName="business" /> Business account
      </label>
      <div class="field">
        <label for="pr-company"
          >Company {{ form.controls.business.value ? '(required)' : '(optional)' }}</label
        >
        <input id="pr-company" formControlName="company" aria-describedby="pr-company-errors" />
        <app-field-errors
          id="pr-company-errors"
          label="Company"
          [errors]="form.controls.company.errors"
          [show]="form.controls.company.touched"
        />
      </div>
    </form>
    <pre class="live mono">
company errors: {{ form.controls.company.errors | json }}  form valid: {{ form.valid }}</pre>
  `,
})
export class BusinessForm {
  readonly form = new FormGroup({
    business: new FormControl(false, { nonNullable: true }),
    company: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    // KEEP THE SAME FUNCTION REFERENCE, so removeValidators can find it
    const required = Validators.required;
    this.form.controls.business.valueChanges.pipe(takeUntilDestroyed()).subscribe((business) => {
      const company = this.form.controls.company;
      if (business) company.addValidators(required);
      else company.removeValidators(required);
      company.updateValueAndValidity(); // validators don't re-run by themselves
    });
  }
}
