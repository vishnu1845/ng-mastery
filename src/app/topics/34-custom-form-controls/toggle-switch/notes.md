## Definition

**Since Angular 22**, a [[component|component]] becomes a form control **without** [[control-value-accessor|`ControlValueAccessor`]]: it only needs a **`value = model()`** (or **`checked = model()`** for a boolean). `formControl`, `formControlName`, [[ng-model|`ngModel`]] and [[signal-forms|Signal Forms]]' [[form-field|`[formField]`]] all write the model and listen to its change. Optional members join in when they exist: a **`disabled`** input (set by `disable()`), a **`touch`** output (marks it touched), and inputs like `errors`, `required`, `invalid`, [[touched|`touched`]]. The contracts are typed as **`FormValueControl<T>`** and **`FormCheckboxControl`**.

## Example

```ts
import { FormCheckboxControl } from '@angular/forms/signals';

@Component({
  selector: 'app-toggle-switch',
  template: `
    <button
      type="button"
      role="switch"
      [attr.aria-checked]="checked()"
      [disabled]="disabled()"
      (click)="checked.set(!checked())"
      (blur)="touch.emit()"
    >
      <span class="track"></span>
      <ng-content />
    </button>
  `,
})
export class ToggleSwitch implements FormCheckboxControl {
  readonly checked = model(false); // the only required part
  readonly disabled = input(false); // optional: disable()/enable()
  readonly touch = output<void>(); // optional: touched
}
```

```html
<app-toggle-switch formControlName="newsletter">Newsletter</app-toggle-switch>
<app-toggle-switch [(ngModel)]="darkMode">Dark mode</app-toggle-switch>
<app-toggle-switch [(checked)]="sounds">Sounds</app-toggle-switch>
<!-- no forms at all -->
```

## Key points

- **Measured in the demo:**

  | Step                                               | Result                                                                       |
  | -------------------------------------------------- | ---------------------------------------------------------------------------- |
  | The `formControlName` directive's `valueAccessor`  | **`null`**, yet the switch is bound                                          |
  | Click the newsletter switch                        | control true; dirty true; touched false                                      |
  | Click, then blur                                   | touched true: from the `touch` output                                        |
  | `setValue(true)`                                   | `aria-checked="true"`; dirty false                                           |
  | `disable()`                                        | the button disabled (the `disabled` input was set); left out of `form.value` |
  | `terms` with `Validators.requiredTrue`, then click | INVALID `{"required":true}` → VALID                                          |
  | `[(ngModel)]="darkMode"`, click                    | the signal went from true to false                                           |

- **Less code than a CVA:** no [[provider|provider]], no callbacks, no `writeValue`. The model is the value, and the forms [[directive|directive]] does the wiring.
- **One component, three uses:** a forms control, a plain [[two-way-binding|two-way binding]] (`[(checked)]`), and a Signal Forms field.
- **`value` or `checked`, never both:** `checked` makes it a checkbox-like control (boolean); `value` is for everything else.
- **When to still write a CVA:** apps or libraries that must run on Angular versions before 22, or a control that wraps a third-party widget with its own API.

## Say it like this

"Since Angular 22, a component can be a form control without ControlValueAccessor: it only needs a value model, or a checked model for booleans. formControl, formControlName, ngModel and Signal Forms' formField write the model and listen to it. Optional members join in: a disabled input and a touch output. In my demo the formControlName directive's valueAccessor was null, yet clicking the switch set the control to true, blur marked it touched, and disable() disabled the button. It also worked with a plain two-way binding."
