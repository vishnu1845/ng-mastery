import { JsonPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { forbiddenNames, noSpaces, startsWithLetter } from './username-validators';

// CUSTOM VALIDATORS sit next to the built-in ones in the same array
@Component({
  selector: 'app-username-form',
  imports: [ReactiveFormsModule, JsonPipe, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <div class="field">
      <label for="un-username">Username</label>
      <input
        id="un-username"
        [formControl]="username"
        [attr.aria-invalid]="username.invalid && username.touched"
        aria-describedby="un-username-errors"
      />
      <app-field-errors
        id="un-username-errors"
        label="Username"
        [errors]="username.errors"
        [show]="username.touched"
      />
    </div>
    <pre class="live mono">username.errors: {{ username.errors | json }}</pre>
  `,
})
export class UsernameForm {
  readonly username = new FormControl('', {
    nonNullable: true,
    validators: [
      Validators.required,
      noSpaces,
      startsWithLetter,
      forbiddenNames(['admin', 'root', 'support']),
    ],
  });
}
