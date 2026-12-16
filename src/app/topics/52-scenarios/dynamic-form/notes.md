## Definition

A **[[dynamic-form]]** is built from data instead of a hand-written [[template|template]]: a list of **field configs** (key, label, type, validators, options), often JSON from the server. One function turns the config into a [[form-group|`FormGroup`]] with one [[form-control|`FormControl`]] per field and its [[validator|validators]]; the template loops over the fields and picks an input with `@switch` on the type. Fields that depend on others (`showWhen: plan = team`) are **disabled while hidden**, so they skip validation and drop out of `form.value`.

## Example

```ts
export const SIGNUP_FORM: FieldConfig[] = [
  { key: 'name', label: 'Name', type: 'text', required: true, minLength: 3 },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'age', label: 'Age', type: 'number', min: 18, max: 99 },
  { key: 'plan', label: 'Plan', type: 'select', options: ['free', 'pro', 'team'], required: true },
  {
    key: 'teamSize',
    label: 'Team size',
    type: 'number',
    required: true,
    min: 2,
    showWhen: { key: 'plan', equals: 'team' },
  },
  { key: 'terms', label: 'I accept the terms', type: 'checkbox', required: true },
];

export function buildForm(fields: FieldConfig[]) {
  const form = new FormGroup<Record<string, FormControl>>({});
  for (const field of fields) {
    const start = field.type === 'checkbox' ? false : null;
    form.addControl(field.key, new FormControl(start, validatorsFor(field)));
  }
  applyVisibility(form, fields); // hidden fields are disabled
  return form;
}
```

<!-- prettier-ignore -->
```html
<form [formGroup]="form()" (ngSubmit)="submit()">
  @for (field of fields(); track field.key) {
    @let control = form().controls[field.key];
    @if (control.enabled) {
      @switch (field.type) {
        @case ('select') {
          <select [formControlName]="field.key">…</select>
        }
        @case ('number') {
          <input type="number" [formControlName]="field.key" />
        }
        @default {
          <input [type]="field.type" [formControlName]="field.key" />
        }
      }
      <app-field-errors [errors]="control.errors" [show]="control.touched || submitted()" [label]="field.label" />
    }
  }
</form>
```

## Key points

- **Measured in the demo:**

  | Measured                                                    | Result                                                                                              |
  | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
  | `buildForm(SIGNUP_FORM)`                                    | controls: name, email, age, plan, teamSize, terms · teamSize disabled · invalid                     |
  | Submit the empty form                                       | Name, Email, Plan and "I accept the terms" are required (age is optional, teamSize hidden)          |
  | Choose the plan "team"                                      | fields on screen 5 → 6 · `teamSize` now in `form.value`                                             |
  | Fill in and submit with plan "pro"                          | sent `{"name":…,"email":…,"age":25,"plan":"pro","terms":true}` · no teamSize · `typeof age`: number |
  | Age 17, name "Na", email "naruto@"                          | min length, email, "Enter 18 or more", plan and terms messages                                      |
  | Type 42 into `<input [type]="'number'">` vs `type="number"` | bound type: `"42"` (a string) · static type: `42` (a number)                                        |
  | The config gets a new "phone" field after the user typed    | 7 controls · a **new** `FormGroup` · the typed name is gone (null)                                  |

- **Disable, don't just hide.** A hidden but enabled control still validates, so the form could never be valid. `disable()` skips its validators and removes it from `form.value` (`getRawValue()` still has it).
- **A bound `[type]` breaks numbers.** Angular picks the number [[control-value-accessor|value accessor]] only for a static `type="number"` in the template. With `[type]="field.type"` the default accessor gives the string `"42"`. That's why the number case has its own `@case`.
- **Rebuilding the form loses the user's input.** If the config can change while the form is open, add or remove controls on the existing group (`addControl`, `removeControl`), or copy the old `getRawValue()` into the new form.
- **Clean up subscriptions per form:** the [[value-changes|`valueChanges`]] subscription that shows and hides fields is made in an [[effect|`effect()`]] and closed in `onCleanup`, so an old form's subscription doesn't keep running.
- **Error messages from the config:** a shared errors [[component|component]] turns `errors` into text, so every field type gets the same messages.
- **[[signal-forms|Signal Forms]]** (topic 35) can do the same with a schema built from the config; the "disable hidden fields" idea is the same there (`disabled()`/`hidden()` rules).
- Interview angles: "validate a field based on another one" (a group validator), "load the config from the server" (an [[http-resource|`httpResource`]] and `@if` before the form), "keep it type-safe" (a config type per field kind).

## Say it like this

"A dynamic form turns a config array into a FormGroup: one FormControl per field with validators from the config, and the template loops over the fields with a switch on the type. Fields that depend on others are disabled while hidden, so they skip validation and leave the value. In the demo, choosing the team plan added the team size field, a submitted pro form sent no team size, and a bound type attribute turned 42 into a string while a static type number gave a real number."
