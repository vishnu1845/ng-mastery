## Definition

A **dynamic form** is built **from data** instead of being written by hand: a JSON list of fields (name, label, type, rules) becomes a [[form-group|`FormGroup`]] (a **[[form-record|`FormRecord`]]**, since the keys come from data) and a [[template|template]] that **loops** over the fields and picks the right input with `@switch`. One [[component|component]] can then render any form the server describes: surveys, settings, admin screens.

## Example

```ts
export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox';
  required?: boolean;
  min?: number;
  options?: string[];
  value?: string | number | boolean;
}

export function buildForm(fields: FieldConfig[]) {
  const form = new FormRecord<FormControl<unknown>>({});
  for (const field of fields) {
    const validators = [];
    if (field.required) validators.push(Validators.required);
    if (field.type === 'email') validators.push(Validators.email);
    if (field.min !== undefined) validators.push(Validators.min(field.min));
    form.addControl(field.name, new FormControl(field.value ?? '', validators));
  }
  return form;
}

// in the component: a new form whenever the config changes
readonly fields = input<FieldConfig[]>([]);
readonly form = computed(() => buildForm(this.fields()));
```

```html
<form [formGroup]="form()">
  @for (field of fields(); track field.name) { @switch (field.type) { @case ('checkbox') {
  <input type="checkbox" [formControlName]="field.name" /> } @case ('select') {
  <select [formControlName]="field.name">
    …
  </select>
  } @default { <input [type]="field.type" [formControlName]="field.name" /> } } }
</form>
```

## Key points

- **Measured in the demo:**

  | Case                                                      | Result                                                                                   |
  | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
  | `buildForm(FEEDBACK_FORM)`                                | `{"name":"","email":"","age":"","topic":"Idea","contactMe":false}`; invalid: name, email |
  | Fill name and email, age 16 (min 18)                      | age errors `{"min":{"min":18,"actual":16}}`                                              |
  | Render FEEDBACK_FORM, then switch the input to EVENT_FORM | 5 fields → 2, with EVENT_FORM's start values: `["", "10"]`                               |

- **`FormRecord`, not `FormGroup`:** the keys aren't known at compile time, and every control has the same type.
- **[[computed|`computed()`]] rebuilds the form** when the config input changes, so the template never points at controls that no longer exist.
- **Map rules to [[validator|validators]] in one place** (`validatorsFor`). The JSON stays data; it never contains code.
- **Keep it small:** a few field types and rules cover most cases. Complex logic (fields that depend on each other) is easier in a hand-written form.

## Say it like this

"A dynamic form is built from data: a JSON list of fields with a name, label, type and rules becomes a FormRecord, and the template loops over the fields with @switch to pick the right input. The JSON never contains code. In my demo the feedback config built five controls with their start values, and age 16 failed min 18. Building the form in a computed from the config input meant switching to another config rebuilt the form, from five fields to two."
