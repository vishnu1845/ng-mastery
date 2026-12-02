import { JsonPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// REACTIVE: the class creates the FormGroup; the template only connects to it
@Component({
  selector: 'app-reactive-form',
  imports: [ReactiveFormsModule, JsonPipe],
  template: `
    <form [formGroup]="form" class="form">
      <div class="field">
        <label for="rf-email">Email</label>
        <input id="rf-email" type="email" formControlName="email" />
      </div>
      <p class="mono muted value">value: {{ form.value | json }} · valid: {{ form.valid }}</p>
    </form>
  `,
})
export class ReactiveForm {
  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });
}
