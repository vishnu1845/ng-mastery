# Write: No spaces in the username

Finish the validator: it returns an error object when the value contains a space, and `null` when all is well.

## Code

```ts
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';

function noSpaces(control: AbstractControl<string>): ValidationErrors | null {
  return null;
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <label>Username <input [formControl]="username" /></label>
    <p>{{ username.hasError('noSpaces') ? 'No spaces, please' : 'Looks good' }}</p>
  `,
})
export class App {
  username = new FormControl('', { nonNullable: true, validators: [noSpaces] });
}
```

## Solution

```ts
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';

function noSpaces(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.includes(' ') ? { noSpaces: true } : null;
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <label>Username <input [formControl]="username" /></label>
    <p>{{ username.hasError('noSpaces') ? 'No spaces, please' : 'Looks good' }}</p>
  `,
})
export class App {
  username = new FormControl('', { nonNullable: true, validators: [noSpaces] });
}
```

## Checks

- A name with a space is an error | type "rock lee" in "Username" | see "No spaces, please"
- A name without one is fine | type "rocklee" in "Username" | see "Looks good"

## Hint

The key of the object you return is the name of the error: the template asks for `'noSpaces'`.

## Why

A validator is a plain function: control in, error object or `null` out. Not `true` or `false`, because a control can have many errors at once, each under its own key.
