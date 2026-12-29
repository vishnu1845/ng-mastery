# Fix: The passwords are never compared

The validator sits on the `repeat` control, where it can't see the other field. Put it on the **group**, and show the message.

## Code

```ts
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';

function same(group: AbstractControl): ValidationErrors | null {
  const { password, repeat } = group.value;
  return password === repeat ? null : { different: true };
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <label>Password <input formControlName="password" /></label>
      <label>Repeat <input formControlName="repeat" /></label>
    </form>
    <p>{{ form.hasError('different') ? 'Not the same' : 'All good' }}</p>
  `,
})
export class App {
  form = inject(NonNullableFormBuilder).group({
    password: '',
    repeat: ['', same],
  });
}
```

## Solution

```ts
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';

function same(group: AbstractControl): ValidationErrors | null {
  const { password, repeat } = group.value;
  return password === repeat ? null : { different: true };
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <label>Password <input formControlName="password" /></label>
      <label>Repeat <input formControlName="repeat" /></label>
    </form>
    <p>{{ form.hasError('different') ? 'Not the same' : 'All good' }}</p>
  `,
})
export class App {
  form = inject(NonNullableFormBuilder).group({ password: '', repeat: '' }, { validators: same });
}
```

## Checks

- Different passwords are an error | type "abc" in "Password" | type "abd" in "Repeat" | see "Not the same"
- Equal ones are fine, whichever changes last | type "abc" in "Password" | type "abd" in "Repeat" | type "abd" in "Password" | see "All good"

## Hint

`group(controls, options)`: the second argument can hold `{ validators: … }` for the whole group.

## Why

A rule about two fields belongs to what contains both. The group is checked again whenever **any** of its controls changes, so the order of typing doesn't matter. The error is on the group, not on the field.
