## Definition

A [[custom-form-control|custom control]] can **validate itself**, so every form that uses it gets the same rule: it implements **`Validator`** (`validate(control)`) and provides itself as **`NG_VALIDATORS`**, next to `NG_VALUE_ACCESSOR`. If the rule depends on inputs (`min`, `max`), it calls the function from **`registerOnValidatorChange`** when they change. A control that needs to **read** its form control (to show its own errors) can instead **inject `NgControl`** and set `ngControl.valueAccessor = this`, without the `NG_VALUE_ACCESSOR` [[provider|provider]].

## Example

```ts
@Component({
  selector: 'app-quantity-stepper',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: QuantityStepper, multi: true },
    { provide: NG_VALIDATORS, useExisting: QuantityStepper, multi: true },
  ],
})
export class QuantityStepper implements ControlValueAccessor, Validator {
  readonly min = input(1);
  readonly max = input(10);
  private onValidatorChange = () => {};

  constructor() {
    effect(() => {
      this.min();
      this.max();
      this.onValidatorChange();
    }); // new limits → re-validate
  }

  validate(control: AbstractControl<number | null>): ValidationErrors | null {
    const value = control.value ?? 0;
    if (value < this.min()) return { min: { min: this.min(), actual: value } };
    if (value > this.max()) return { max: { max: this.max(), actual: value } };
    return null;
  }
  registerOnValidatorChange(fn: () => void) {
    this.onValidatorChange = fn;
  }
  // …writeValue, registerOnChange, registerOnTouched, setDisabledState
}

// THE OTHER WAY: read the control instead of providing an accessor
export class GuestStepper implements ControlValueAccessor {
  protected readonly ngControl = inject(NgControl, { self: true, optional: true });
  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }
  // template: <app-field-errors [errors]="ngControl?.errors" [show]="!!ngControl?.touched" />
}
```

## Key points

- **Measured in the demo** (tickets: the stepper with min 1, max 6; the [[form-control|`FormControl`]] has **no** [[validator|validators]] of its own):

  | Step                                                             | Result                                                                              |
  | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
  | `tickets.setValue(9)`                                            | INVALID `{"max":{"max":6,"actual":9}}`                                              |
  | `tickets.setValue(0)`                                            | `{"min":{"min":1,"actual":0}}`: the directive merged the control's validator in     |
  | Tickets 2, then the `min` input changes to 3                     | VALID → INVALID `{"min":{"min":3,"actual":2}}`, through `registerOnValidatorChange` |
  | `setValue(9)`, then `reset()`                                    | tickets 1, VALID                                                                    |
  | Self-aware stepper: guests 2 → 5 (form says `Validators.max(4)`) | its **own** message: "Enter 4 or less."                                             |
  | ❌ Provides `NG_VALUE_ACCESSOR` **and** injects `NgControl`      | **NG0200** circular dependency (production: bare "NG0200")                          |

- **Rules that belong to the control** (a stepper's limits, a date picker's range, a phone input's format) go in the control; rules that belong to the form (required here, not there) stay in the form. Both run together.
- **`registerOnValidatorChange`** is how a control says "my rule changed": without it, changing `min` leaves the old result until the next value change.
- **Injecting `NgControl` replaces the provider:** `NgControl` needs the value accessor, so if the accessor also needs `NgControl`, neither can be created. Use `{ self: true, optional: true }` so the control still renders outside a form.
- **Why read the control:** to show messages inside the [[component|component]], mark itself `aria-invalid`, or style its own touched/invalid state.

## Say it like this

"A custom control can validate itself: it implements Validator and provides itself as NG_VALIDATORS next to NG_VALUE_ACCESSOR, so every form gets the rule. In my demo the FormControl had no validators, yet setValue(9) on a stepper with max 6 was invalid. When the rule depends on inputs, registerOnValidatorChange re-validates: changing min to 3 turned a valid 2 invalid. To read its own errors, a control can inject NgControl and set itself as the valueAccessor. But doing that while also providing NG_VALUE_ACCESSOR threw NG0200, a circular dependency."
