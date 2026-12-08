## Definition

Angular 22 has **three forms APIs** for the same job. **Template-driven** forms keep the rules in the [[template|template]] ([[ng-model|`ngModel`]] + attributes) and suit small forms. **Reactive** forms keep a [[form-group|`FormGroup`]] model in the class, with [[observable|Observables]] for changes, and suit large or dynamic forms and existing apps. **[[signal-forms|Signal Forms]]** wrap your own [[signal|signal]] with a schema of rules and expose all state as signals; they are the natural choice for new code in signal-based apps.

## Example

```ts
// TEMPLATE-DRIVEN
<input name="email" ngModel required email />

// REACTIVE
form = inject(NonNullableFormBuilder).group({
  email: ['', [Validators.required, Validators.email]],
  nickname: [{ value: 'Kyuubi', disabled: true }],
});

// SIGNAL FORMS
model = signal({ email: '', nickname: 'Kyuubi' });
profile = form(this.model, (path) => {
  required(path.email);
  email(path.email);
  disabled(path.nickname);
});
```

## Key points

- **Measured in the demo** (email required + email, nickname "Kyuubi" disabled; the same steps on all three):

  | Measured                        | Template-driven                       | Reactive                                | Signal Forms                                                     |
  | ------------------------------- | ------------------------------------- | --------------------------------------- | ---------------------------------------------------------------- |
  | Value on the first render       | **`{}`**                              | `{"email":""}`                          | `{"email":"","nickname":"Kyuubi"}`                               |
  | A microtask later               | `{"email":""}`                        | `{"email":""}`                          | same                                                             |
  | Disabled nickname in the value? | no                                    | no                                      | **yes**                                                          |
  | Email errors on load            | `{"required":true}`                   | `{"required":true}`                     | `[{"kind":"required"}]`                                          |
  | Typing, value read at once      | updated                               | updated                                 | updated                                                          |
  | `ng-*` classes on the input     | `ng-untouched ng-pristine ng-invalid` | same                                    | **none** (opt in with `NG_STATUS_CLASSES`)                       |
  | Type, then reset                | `resetForm()`: `{"email":null}`       | `reset()`: `{"email":""}` (nonNullable) | `reset()`: **keeps the typed value** (clears touched/dirty only) |

- **Choose by the code around it:** a two-field search box is fine template-driven; a big reactive app keeps [[reactive-form|reactive forms]] (and migrates gradually with the compat package); new signal-based screens use Signal Forms.
- **Signal Forms' biggest differences:** the model is your data (no copy, nothing dropped for disabled fields), rules live in a typed schema, async validation uses [[resource|resources]], and every state is a signal.
- **What stays the same:** touched on blur, dirty on user changes, the [[custom-form-control|custom controls]] from topic 34, and good error-message habits (touched or submitted, `aria-invalid`, `aria-describedby`).

## Say it like this

"Angular 22 has three forms APIs. Template-driven forms keep rules in the template and suit small forms. Reactive forms keep a FormGroup model in the class with Observables, good for big forms and existing apps. Signal Forms wrap my own signal with a schema and expose every state as a signal, my choice for new code. Measuring one form three ways, template-driven started empty for a microtask, only Signal Forms kept the disabled field in the value and added no ng classes, and their reset kept the data."
