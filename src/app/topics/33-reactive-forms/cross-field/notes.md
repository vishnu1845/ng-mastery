## Definition

A **[[cross-field-validation|cross-field validator]]** checks **two or more controls together**, like "the passwords match" or "the end date is after the start date". It goes on the **[[form-group|`FormGroup`]]** that holds those controls (`{ validators: … }` as the group's options), so it receives the group and can read every field. Its error lands on the **group**, not on a field.

## Example

```ts
export function matching(first: string, second: string): ValidatorFn {
  return (group) => {
    const a = group.get(first)?.value;
    const b = group.get(second)?.value;
    if (!a || !b) return null; // `required` reports empty fields
    return a === b ? null : { mismatch: "The passwords don't match." };
  };
}

form = this.fb.group(
  { password: ['', Validators.required], confirm: ['', Validators.required] },
  { validators: matching('password', 'confirm') },
);
```

```html
<input
  formControlName="confirm"
  [attr.aria-invalid]="form.hasError('mismatch') && form.controls.confirm.touched"
/>
<app-field-errors [errors]="form.errors" [show]="form.controls.confirm.touched" />
```

## Key points

- **Measured in the demo:**

  | Case                                                                         | Group errors                                     | `confirm` errors                                  |
  | ---------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------- |
  | "secret1" / "secret2"                                                        | `{"mismatch":…}`; form valid **false**           | `null`                                            |
  | "secret1" / ""                                                               | `null`                                           | `{"required":true}`                               |
  | then change **password** to "secret2"                                        | `null`, valid true: re-checked from either field | `null`                                            |
  | the old trick: `confirm.setErrors({ mismatch: true })`, then type in confirm | –                                                | **`null`**: wiped by the control's own validation |
  | the validator put on the `confirm` control instead                           | –                                                | `null`: a lone control can't see its sibling      |

- **Put it on the group:** the group re-validates whenever any child changes, so editing either field updates the error.
- **Show it next to the second field** but read it from `form.errors`, and decide when to show it with the second field's [[touched|`touched`]].
- **Don't push the error into a child with `setErrors()`:** the child's next validation run replaces it.
- **A nested group** keeps related rules together: the demo's `trip` group has its own `dateRange` [[validator|validator]].

## Say it like this

"A cross-field validator compares controls, like matching passwords. It goes on the FormGroup that holds them, so it gets the group and can read both fields, and its error lands on the group. In my demo secret1 and secret2 gave a mismatch on the group while the confirm field had no error, and fixing either field cleared it. The old trick of calling setErrors on the confirm field failed: its own validation wiped the error on the next keystroke. So I read form.errors and show it under the second field."
