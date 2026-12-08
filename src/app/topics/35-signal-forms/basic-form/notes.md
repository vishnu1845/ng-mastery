## Definition

**Signal Forms** (`@angular/forms/signals`, stable since Angular 22) build a form **around your own [[signal|signal]]**. You keep the data in a `signal()`; **`form(model, schema)`** returns a **field tree** with one field for every property, and each field is a function that returns its **state as signals** (`value()`, `valid()`, `errors()`, `touched()`…). In the [[template|template]], **`[formField]`** binds an input to a field, two-way. There is no second copy of the data: the model _is_ the form value.

## Example

```ts
@Component({
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="profile">
      <input [formField]="profile.name" />
      <input type="email" [formField]="profile.email" />
      <input [formField]="profile.address.city" />
    </form>
  `,
})
export class ProfileForm {
  readonly model = signal({ name: 'Naruto', email: '', address: { city: 'Konoha' } });

  readonly profile = form(this.model, (path) => {
    required(path.name);
    email(path.email);
  });
}

profile.name().value(); // 'Naruto'
profile.address.city().value.set('Suna'); // writes into model()
profile().valid(); // the whole form
```

## Key points

- **Measured in the demo:**

  | What                                                 | Result                                                                                             |
  | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
  | `form(model)`, no template: `profile.name().value()` | "Naruto"; `profile().value() === model()` **true**: the same object                                |
  | `profile.address.city().value.set('Suna')`           | the model now has "Suna", as a **new** root and address object; the old object still says "Konoha" |
  | Type "Sasuke" in the name input                      | `model().name` is "Sasuke" at once                                                                 |
  | `model.update(…city: 'Suna')` from code              | the input shows it after change detection                                                          |
  | The rendered `<form>` and name input                 | `novalidate`; `name="ng.formN.name"`; `required` set by the rule; **no `ng-*` classes**            |
  | Submit the `<form>`                                  | default prevented: no page reload                                                                  |

- **The model is the source of truth.** Writing a field writes the model ([[immutability|immutably]]: new objects up the path), and writing the model updates the fields. Read it like any signal: [[computed|`computed()`]], [[effect|`effect()`]], a template.
- **A field tree mirrors the model's shape:** `profile.address.city` is a field; call it, `profile.address.city()`, to get its state.
- **`[formRoot]`** on the `<form>` adds `novalidate`, prevents the page reload and runs the form's `submission` action (lesson "Async validation & submit()").
- **Rules are not in the template:** the [[form-schema|schema function]] holds them, so they are typed and easy to reuse.
- **No `ng-*` classes by default**; style with the state signals (`[class.error]="field().invalid()"`) or turn the classes on (lesson "Migrating").

## Say it like this

"Signal Forms, stable in Angular 22, build a form around my own signal. I keep the data in a signal, call form with it and a schema of rules, and get a field tree whose fields return their state as signals. In the template, formField binds an input both ways. In my demo the form's value was the very same object as the model, typing updated the model at once, and setting a field created new objects up the path, so the model stayed immutable."
