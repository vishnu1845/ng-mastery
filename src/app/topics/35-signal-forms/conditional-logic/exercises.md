# Write: The gift message

The field `message` can be used only when `gift` is ticked. Write the rule with `disabled()`, not in the template.

## Code

```ts
import { Component, signal } from '@angular/core';
import { disabled, form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label><input type="checkbox" aria-label="Gift" [formField]="order.gift" /> Gift</label>
    <label>Message <input [formField]="order.message" /></label>
  `,
})
export class App {
  readonly model = signal({ gift: false, message: '' });
  readonly order = form(this.model, (path) => {
    // your rule here
  });
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { disabled, form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label><input type="checkbox" aria-label="Gift" [formField]="order.gift" /> Gift</label>
    <label>Message <input [formField]="order.message" /></label>
  `,
})
export class App {
  readonly model = signal({ gift: false, message: '' });
  readonly order = form(this.model, (path) => {
    disabled(path.message, ({ valueOf }) => !valueOf(path.gift));
  });
}
```

## Checks

- Without a gift the message is disabled | 1 of "input:disabled"
- With a gift you can write | tick "Gift" | 0 of "input:disabled"

## Hint

`disabled(field, rule)`: the rule returns true when the field is off. `valueOf(path.gift)` reads the other field.

## Why

The rule lives in the form, so every template with this field follows it. A disabled field is also not validated, so a hidden "required" can't block the form.
