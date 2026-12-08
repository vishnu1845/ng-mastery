import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { StateTable } from '../../32-template-driven-forms/_shared/state-table';
import { UsernameServer, usernameFreeDebounced } from './username-check';

// ASYNC VALIDATORS go in asyncValidators (or the third argument); sync ones run first
@Component({
  selector: 'app-signup-async',
  imports: [ReactiveFormsModule, FieldErrors, StateTable],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <div class="field">
      <label for="sa-username">Username (taken: admin, naruto, goku)</label>
      <input
        id="sa-username"
        [formControl]="username"
        [attr.aria-invalid]="username.invalid && username.touched"
        aria-describedby="sa-username-errors"
      />
      @if (username.pending) {
        <p class="field-hint" role="status">Checking…</p>
      }
      <app-field-errors
        id="sa-username-errors"
        label="Username"
        [errors]="username.errors"
        [show]="username.touched"
      />
    </div>
    <p class="note mono">requests the server received: {{ server.requests() }}</p>
    <app-state-table [control]="username" />
  `,
})
export class SignupAsync {
  protected readonly server = inject(UsernameServer);

  readonly username = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
    asyncValidators: usernameFreeDebounced(),
  });
}
