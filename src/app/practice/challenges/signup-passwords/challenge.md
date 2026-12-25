## Task

Build the sign-up as a **reactive form**:

- Name is required. Password needs at least 6 characters.
- The two passwords must match. Write your own validator for the **group**, and show **The passwords don't match** once the user has left the second field.
- "Sign up" shows every message (class `error`) when the form is invalid, and **Account created for …** when it is valid.

## Starter

```ts
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form>
      <p>
        <label for="name">Name</label>
        <input id="name" />
      </p>
      <p>
        <label for="password">Password</label>
        <input id="password" type="password" />
      </p>
      <p>
        <label for="repeat">Repeat password</label>
        <input id="repeat" type="password" />
      </p>
      <button type="button">Sign up</button>
    </form>
    <p>{{ message() }}</p>
  `,
})
export class App {
  private readonly builder = inject(FormBuilder).nonNullable;
  readonly message = signal('');
}
```

## Solution

```ts
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

function samePasswords(group: AbstractControl): ValidationErrors | null {
  const same = group.get('password')?.value === group.get('repeat')?.value;
  return same ? null : { mismatch: true };
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="signUp()">
      <p>
        <label for="name">Name</label>
        <input id="name" formControlName="name" />
        @if (form.controls.name.invalid && form.controls.name.touched) {
          <span class="error">Enter your name</span>
        }
      </p>
      <p>
        <label for="password">Password</label>
        <input id="password" type="password" formControlName="password" />
        @if (form.controls.password.invalid && form.controls.password.touched) {
          <span class="error">At least 6 characters</span>
        }
      </p>
      <p>
        <label for="repeat">Repeat password</label>
        <input id="repeat" type="password" formControlName="repeat" />
        @if (form.hasError('mismatch') && form.controls.repeat.touched) {
          <span class="error">The passwords don't match</span>
        }
      </p>
      <button>Sign up</button>
    </form>
    <p>{{ message() }}</p>
  `,
})
export class App {
  private readonly builder = inject(FormBuilder).nonNullable;
  readonly message = signal('');

  readonly form = this.builder.group(
    {
      name: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      repeat: [''],
    },
    { validators: samePasswords },
  );

  signUp(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.message.set(`Account created for ${this.form.getRawValue().name}`);
  }
}
```

## Hints

1. A validator is a function that gets a control and returns `null` (fine) or an object with the error: `{ mismatch: true }`.
2. One field can't see the other, so the rule belongs to the group: `group({ … }, { validators: samePasswords })`. The error is on the form: `form.hasError('mismatch')`.
3. In `signUp()`: when the form is invalid, call `form.markAllAsTouched()`, so every message appears.

## Why it works

A rule about two fields sits on their common parent, because that is the only place that sees both values. Keeping the button enabled and showing what is wrong after a click is kinder than a grey button that explains nothing.
