import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';

// A VALIDATOR FOR THE ARRAY ITSELF: between 1 and 3 phones
function oneToThree(array: AbstractControl<unknown[]>): ValidationErrors | null {
  const count = array.value.length;
  if (count < 1) return { tooFew: 'Add at least one phone.' };
  return count > 3 ? { tooMany: 'At most three phones.' } : null;
}

// FORMARRAY: a list of controls whose length changes at runtime
@Component({
  selector: 'app-phones-form',
  imports: [ReactiveFormsModule, JsonPipe, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <div class="field">
        <label for="ph-name">Name</label>
        <input id="ph-name" formControlName="name" />
      </div>
      <fieldset class="form-group" formArrayName="phones">
        <legend>formArrayName="phones"</legend>
        <!-- track the control itself, so removing one keeps the others' inputs -->
        @for (phone of phones.controls; track phone; let i = $index) {
          <div class="phone-row">
            <label class="visually-hidden" [for]="'ph-phone-' + i">Phone {{ i + 1 }}</label>
            <input [id]="'ph-phone-' + i" [formControlName]="i" inputmode="tel" />
            <button type="button" class="btn btn-ghost" (click)="remove(i)">
              Remove {{ i + 1 }}
            </button>
          </div>
        }
        <app-field-errors id="ph-errors" label="Phones" [errors]="phones.errors" />
      </fieldset>
      <div class="form-actions">
        <button type="button" class="btn" (click)="add()">Add phone</button>
      </div>
    </form>
    <pre class="live mono">form.value: {{ form.value | json }}  valid: {{ form.valid }}</pre>
  `,
  styles: `
    .phone-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: var(--space-2);
    }
  `,
})
export class PhonesForm {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    name: ['Naruto', Validators.required],
    phones: this.fb.array([this.phone('98220 11111')], oneToThree),
  });

  get phones() {
    return this.form.controls.phones;
  }

  private phone(value = '') {
    return this.fb.control(value, [Validators.required, Validators.pattern('[0-9 ]{10,12}')]);
  }

  add(): void {
    this.phones.push(this.phone());
  }

  remove(index: number): void {
    this.phones.removeAt(index);
  }
}
