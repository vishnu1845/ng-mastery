## Definition

**`disable()`** and **`enable()`** turn a control (or a whole group) off and on **from the model**. A disabled control has status **`DISABLED`**, its [[validator|validators]] don't count, it is **left out of the parent's `value`**, and Angular disables its input in the [[dom|DOM]]. **`updateOn`** (`'change'`, `'blur'` or `'submit'`) decides when typing reaches the model and validation runs; set it per control or for a whole group.

## Example

```ts
readonly form = this.fb.group({
  address: this.fb.control('', { validators: Validators.required, updateOn: 'blur' }),
  gift: false,
  message: this.fb.control({ value: '', disabled: true }, Validators.required), // disabled at start
});

constructor() {
  this.form.controls.gift.valueChanges.pipe(takeUntilDestroyed()).subscribe((gift) => {
    if (gift) this.form.controls.message.enable();
    else this.form.controls.message.disable();
  });
}

// ❌ not this: <input formControlName="message" [disabled]="!gift" />
```

## Key points

- **Measured in the demo** (a group `{ name: 'Naruto', phone: '' }`, phone required):

  | Code                                                    | Result                                                                             |
  | ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
  | `phone.disable()`                                       | form INVALID → **VALID**; phone DISABLED, errors `null`; value `{"name":"Naruto"}` |
  | `form.disable()`                                        | form DISABLED, `valid` and `invalid` both false; value **keeps both fields**       |
  | `phone.disable(); phone.setValue('99'); phone.enable()` | a disabled control still takes values; after enable: VALID, phone "99"             |
  | `new FormControl({ value: 'x', disabled: true })`       | value "x", DISABLED                                                                |
  | `<input [formControl]="name" [disabled]="true" />`      | **control not disabled, input not disabled**; development warns                    |
  | Type "MG Road" in Address (`updateOn: 'blur'`)          | model `""` until blur, then "MG Road"                                              |
  | Tick "This is a gift"                                   | message DISABLED → INVALID (required, empty); input enabled; now in `value`        |

- **Disable in the model, never with `[disabled]`:** the binding does nothing to the control (the demo measured it) and only prints a warning in development. Use `{ value, disabled: true }` at creation, or `disable()`/`enable()`.
- **A disabled field is not sent**: `value` leaves it out. Use `getRawValue()` when the server needs it (a read-only id, say).
- **Disabling the whole form keeps every value** (Angular's rule: when all controls are disabled, `value` includes them). Some apps disable the form while saving; a `saving` [[signal|signal]] on the button is simpler.
- **`updateOn: 'blur'`** suits expensive or [[async-validator|async validators]]; **`'submit'`** checks the whole form once. Set it for the group with `fb.group({…}, { updateOn: 'blur' })`; a control's own option wins.
- **`disable({ emitEvent: false })`** avoids firing [[value-changes|`valueChanges`]]/`statusChanges`, useful inside a `valueChanges` subscription.

## Say it like this

"In reactive forms I enable and disable controls from the model with enable() and disable(), never with a disabled binding: in my demo [disabled]='true' disabled neither the control nor the input, it only warns in development. A disabled control has status DISABLED, and it's left out of value: disabling the required phone made the form valid and removed phone from value, so I use getRawValue when the server needs it. updateOn decides when typing reaches the model: with blur, the address stayed empty until I left the field."
