# Write: The passwords must match

Write the rule for `confirm`: when it differs from `password`, the error message is `Not the same`.

## Code

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, validate } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label>Password <input [formField]="signup.password" /></label>
    <label>Confirm <input [formField]="signup.confirm" /></label>
    <p>{{ signup.confirm().errors()[0]?.message ?? 'All good' }}</p>
  `,
})
export class App {
  readonly model = signal({ password: '', confirm: '' });
  readonly signup = form(this.model, (path) => {
    validate(path.confirm, () => undefined);
  });
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, validate } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label>Password <input [formField]="signup.password" /></label>
    <label>Confirm <input [formField]="signup.confirm" /></label>
    <p>{{ signup.confirm().errors()[0]?.message ?? 'All good' }}</p>
  `,
})
export class App {
  readonly model = signal({ password: '', confirm: '' });
  readonly signup = form(this.model, (path) => {
    validate(path.confirm, ({ value, valueOf }) =>
      value() === valueOf(path.password)
        ? undefined
        : { kind: 'mismatch', message: 'Not the same' },
    );
  });
}
```

## Checks

- Different passwords are an error | type "abc" in "Password" | type "abd" in "Confirm" | see "Not the same"
- Changing the first one is enough to fix it | type "abc" in "Password" | type "abd" in "Confirm" | type "abd" in "Password" | see "All good"

## Hint

The function gets `{ value, valueOf }`: `value()` is this field, `valueOf(path.password)` another one. No error means `undefined`.

## Why

A rule is a computed signal: it reads both fields, so it runs again when **either** changes. And the error sits right on the field where the message belongs, not on a group.
