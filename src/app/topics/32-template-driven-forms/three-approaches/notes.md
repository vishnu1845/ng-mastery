## Definition

Angular has **three ways to build a form**, all in `@angular/forms`:

- **Template-driven forms** (`FormsModule`): you write the form in the [[template|template]] with [[ng-model|`ngModel`]] and [[html-attribute|HTML attributes]] like `required`; [[directive|directives]] create the form model for you.
- **[[reactive-form|Reactive forms]]** (`ReactiveFormsModule`): you create a [[form-group|`FormGroup`]] of [[form-control|`FormControl`]]s in the class and connect the template to it.
- **[[signal-forms|Signal Forms]]** (`@angular/forms/signals`, stable since Angular 22): your own [[signal|signal]] is the model; `form()` adds state and validation around it.

## Example

```ts
// TEMPLATE-DRIVEN: the template is the source of truth
<form #f="ngForm">
  <input name="email" ngModel required email />
</form>

// REACTIVE: the class is the source of truth
readonly form = new FormGroup({
  email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
});
<form [formGroup]="form"><input formControlName="email" /></form>

// SIGNAL FORMS: your signal is the source of truth
readonly model = signal({ email: '' });
readonly signup = form(this.model, (path) => {
  required(path.email);
  email(path.email);
});
<form [formRoot]="signup"><input [formField]="signup.email" /></form>
```

## Key points

- **Measured in the demo** (the same field, required and an email, each form mounted fresh):

  | What                                 | Template-driven                                 | Reactive       | Signal Forms         |
  | ------------------------------------ | ----------------------------------------------- | -------------- | -------------------- |
  | Where the rules live                 | template attributes                             | the class      | the class (a schema) |
  | `value` right after the first render | **`{}`**                                        | `{"email":""}` | `{"email":""}`       |
  | `value` one microtask later          | `{"email":""}`                                  | `{"email":""}` | `{"email":""}`       |
  | Input classes on the first render    | `ng-valid`, then `ng-invalid` a microtask later | `ng-invalid`   | **none**             |
  | `novalidate` on the `<form>`         | added                                           | added          | added (`formRoot`)   |
  | `'naruto@example'` (no dot) is valid | true                                            | true           | true                 |

- **Template-driven forms build their model a microtask late.** Each `ngModel` registers itself in a `Promise.then()`, so code that reads the form during the first render sees `{}` and a briefly valid field. Read it later, on submit or on events.
- **Signal Forms add no `ng-*` classes** by default (you can add them with `provideSignalFormsConfig({ classes })`), so style them with your own bindings.
- **Which to choose:**
  - template-driven for small, simple forms (login, search, contact);
  - reactive for large, dynamic or heavily tested forms (this site's next topic);
  - Signal Forms for new code that already uses signals (topic 35).
- **Don't mix them in one form:** `ngModel` inside a `[formGroup]` throws an error in development; use one approach per form.

## Say it like this

"Angular offers three form styles. Template-driven forms put the form in the template with ngModel and attributes like required. Reactive forms build a FormGroup in the class. Signal Forms, stable in Angular 22, wrap your own signal with form(). In my demo the template-driven form's value was an empty object right after the first render, because each ngModel registers a microtask later; the other two had the value at once. Signal Forms added no ng-invalid classes. I use template-driven forms for small forms, reactive or Signal Forms for big ones."
