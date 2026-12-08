## Definition

Existing [[reactive-form|reactive forms]] don't have to be rewritten at once. **`@angular/forms/signals/compat`** works both ways: **bottom-up**, a **`SignalFormControl`** (a control with [[signal-forms|Signal Forms]] rules) goes **inside a reactive [[form-group|`FormGroup`]]** and is bound with `[formField]="control.fieldTree"`; **top-down**, **`compatForm()`** builds a [[signal|signal]] form whose model **contains existing [[form-control|`FormControl`]]s**. **`provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })`** brings back the `ng-*` classes, and **`extractValue(form, { dirty: true })`** returns only changed fields.

## Example

```ts
// BOTTOM-UP: one new field in an old FormGroup
readonly name = new SignalFormControl('Naruto', (path) => required(path));
readonly profile = new FormGroup({ name: this.name, age: new FormControl(17) });
// <input [formField]="name.fieldTree" />  <input formControlName="age" />

// TOP-DOWN: a new form that still holds an old control
readonly phone = new FormControl('', { nonNullable: true, validators: Validators.required });
readonly model = signal({ name: 'Sasuke', phone: this.phone });
readonly contact = compatForm(this.model, (path) => required(path.name));

// OLD CSS KEEPS WORKING
providers: [provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })]

// ONLY WHAT CHANGED, FOR A PATCH REQUEST
extractValue(user, { dirty: true }); // { city: 'Suna' }
```

## Key points

- **Measured in the demo:**

  | Case                                                        | Result                                                                                                                                                      |
  | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `SignalFormControl` in a `FormGroup`; then the name cleared | `{"name":"Naruto","age":17}` VALID → INVALID, name errors `{ required: … }`                                                                                 |
  | Type "Itachi" in its `[formField]` input                    | the group's value updated **after change detection**; the group's `valueChanges` fired once                                                                 |
  | `compatForm` with a `FormControl` in the model              | `contact().value().phone` **is the `FormControl` itself**; `contact.phone().value()` is `""`; `extractValue` unwraps it; invalid (the control's `required`) |
  | `phone.setValue('98220 11111')` on the old control          | `contact.phone().value()` follows; the form becomes valid                                                                                                   |
  | `provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })`  | `ng-untouched ng-pristine ng-invalid` on the input                                                                                                          |
  | `extractValue(user, { dirty: true })` after one change      | `{"city":"Suna"}`                                                                                                                                           |

- **Pick a direction:** bottom-up when a big reactive form needs one new field; top-down when a new screen must reuse controls owned elsewhere.
- **Validity merges:** a `FormControl`'s [[validator|validators]] count in the signal form, and a `SignalFormControl`'s rules count in the `FormGroup`.
- **Don't `JSON.stringify` a compat form's raw value:** it contains `FormControl` objects (the demo's first attempt crashed with "circular structure"). Use `extractValue()`.
- **Classes are written after render** (an `afterRenderEffect`), so they appear one frame later than the state signals.

## Say it like this

"Existing reactive forms can move to Signal Forms gradually, one piece at a time, with the compat package. Bottom-up, a SignalFormControl with signal rules goes inside an existing FormGroup; in my demo clearing it made the whole group invalid. Top-down, compatForm builds a signal form whose model still contains old FormControls; the form's validity followed the old control's validator. provideSignalFormsConfig with NG_STATUS_CLASSES brings the ng classes back for existing CSS, and extractValue with dirty true returned only the changed field, ready for a PATCH request."
