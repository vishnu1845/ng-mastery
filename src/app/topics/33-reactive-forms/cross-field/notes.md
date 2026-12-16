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

**Q: How do you validate two fields together, like matching passwords?**

"I put a validator on the FormGroup that holds both fields, so it can read them and compare. The error lands on the group, not on a field, so I show it under the confirm field from the group's errors. Setting errors directly on the confirm field doesn't work, because its own validation wipes them."
