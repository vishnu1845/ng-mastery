## Definition

**`ControlValueAccessor`** is the interface that connects a [[component|component]] to the forms API. It has four methods: **`writeValue(value)`** (forms → control: show this value), **`registerOnChange(fn)`** (save the function to call when the user changes the value), **`registerOnTouched(fn)`** (save the function to call when the user leaves the control) and **`setDisabledState(disabled)`** (optional). The component registers itself with the **`NG_VALUE_ACCESSOR`** token, using `useExisting` and `multi: true`.

## Example

```ts
@Component({
  selector: 'app-name-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: NameInput, multi: true }],
  template: `
    <input
      [value]="text()"
      [disabled]="disabled()"
      (input)="typed($any($event.target).value)"
      (blur)="onTouched()"
    />
  `,
})
export class NameInput implements ControlValueAccessor {
  protected readonly text = signal('');
  protected readonly disabled = signal(false);
  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: string | null) {
    this.text.set(value ?? '');
  } // FORMS → CONTROL
  registerOnChange(fn: (value: string) => void) {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean) {
    this.disabled.set(disabled);
  }

  protected typed(value: string) {
    // CONTROL → FORMS
    this.text.set(value);
    this.onChange(value);
  }
}
```

## Key points

- **Measured in the demo** (a logged control bound to `FormControl('Naruto')`; only the calls each step caused):

  | Step                                                           | Calls                                                                                         |
  | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
  | The binding is set up                                          | `writeValue("Naruto")` → `setDisabledState(false)` → `registerOnChange` → `registerOnTouched` |
  | `setValue('Goku')`                                             | `writeValue("Goku")`                                                                          |
  | `setValue('Goku', { emitModelToViewChange: false })`           | **no calls**                                                                                  |
  | `setValue('Naruto')` (the same value)                          | `writeValue("Naruto")` again: no equality check                                               |
  | The user types "Sasuke", then leaves                           | `onChange("Sasuke")` → `onTouched()`; control "Sasuke", dirty, touched                        |
  | `disable()`, then `enable()`                                   | `setDisabledState(true)` → `setDisabledState(false)`                                          |
  | `reset()`                                                      | **`writeValue(null)`**                                                                        |
  | ❌ `writeValue` also calls `onChange`, then `setValue('Goku')` | control **dirty**, `valueChanges` fired **twice**                                             |

- **`writeValue` comes first,** before the callbacks are registered: start the callbacks as no-ops.
- **Handle `null`:** `reset()` writes `null` (unless the control is `nonNullable`), so `writeValue(value ?? default)`.
- **Never call `onChange` from `writeValue`:** the form already knows the value; echoing it back marks the control dirty and fires [[value-changes|`valueChanges`]] again.
- **Call `onTouched` on blur,** so "touched" error messages work (for a group of buttons, when focus leaves the whole group).
- **`setDisabledState` is called on every setup** (Angular 15+ default `'always'`), not only when disabled.
- **`useExisting`, not `useClass`:** the token must point to _this_ instance. No `forwardRef` is needed in modern Angular.

## Say it like this

**Q: What methods does ControlValueAccessor have?**

"Four: writeValue shows a value from the form, registerOnChange and registerOnTouched save the callbacks I call when the user changes or leaves the control, and setDisabledState disables it. The component provides itself as NG_VALUE_ACCESSOR with useExisting and multi: true. The classic bug is calling onChange inside writeValue."
