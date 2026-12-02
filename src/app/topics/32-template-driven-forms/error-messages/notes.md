## Definition

**Showing error messages** well means three things: the **right moment** (not before the user had a chance to type: show them once a field is **touched**, or after the user **tried to submit**), **readable text** (turn the `errors` object into sentences), and **accessibility** (`aria-invalid` on the input and `aria-describedby` pointing at the messages, so screen readers read them). This site does all three with one small shared [[component|component]], `FieldErrors`.

## Example

```ts
// the rule: invalid, and the user has touched it or pressed submit
show(field: NgModel): boolean {
  return !!field.invalid && (!!field.touched || this.ngForm().submitted);
}
```

```html
<input
  id="email"
  name="email"
  type="email"
  ngModel
  required
  email
  #email="ngModel"
  [attr.aria-invalid]="show(email)"
  aria-describedby="email-errors"
/>
<app-field-errors id="email-errors" label="Email" [errors]="email.errors" [show]="show(email)" />
```

```ts
// FieldErrors (src/app/shared/forms/field-errors.ts): errors object → sentences
// { required: true }                                → "Email is required."
// { minlength: { requiredLength: 8, actualLength: 3 } } → "Enter at least 8 characters (now 3)."
// { taken: 'That username is taken.' }              → a custom validator's own message
```

## Key points

- **Measured in the demo** (three empty required fields; visible messages after each step):

  | Show messages when       | On load | Left Name empty | Typed "a" in Email | Pressed Create account |
  | ------------------------ | ------- | --------------- | ------------------ | ---------------------- |
  | always                   | **3**   | 3               | 3                  | 3                      |
  | dirty                    | 0       | **0**           | 1                  | **1**                  |
  | touched                  | 0       | 1               | 1                  | **1**                  |
  | **touched or submitted** | 0       | 1               | 1                  | **3**                  |

- **Why "touched or submitted" wins:**
  - "always" shouts at a form nobody has filled in yet;
  - "dirty" never complains about a field the user skipped;
  - "touched" says nothing when the user presses submit on an untouched form.
- **Don't disable the submit button** for an invalid form: the user can't find out why. Let them submit, show every message, and **move focus to the first invalid field** (the demo does `querySelector('input.ng-invalid')?.focus()`).
- **Accessibility:**
  - `aria-invalid="true"` marks the field;
  - `aria-describedby` makes a screen reader read the hint and the messages when the field gets focus;
  - `aria-live="polite"` on the messages announces new ones.
- **Shared styles, no CSS [[framework|framework]]:** `styles/_forms.scss` colors fields with Angular's own classes (`.ng-invalid.ng-touched`, `.ng-submitted .ng-invalid`, `.ng-pending`) and `[aria-invalid='true']`, using the site's color tokens. The same styles serve the reactive and [[signal|signal]] forms topics.
- **Messages live in one place**, so wording stays consistent; a custom [[validator|validator]] can return its own message as the error's value.

## Say it like this

"I show an error when the field is invalid and the user either touched it or pressed submit. In my demo with three empty fields, 'always' showed three messages on load, 'dirty' never complained about the skipped field, 'touched' showed only one after submit, and touched-or-submitted showed one, then all three on submit. I never disable the submit button; I move focus to the first invalid field. For accessibility, aria-invalid marks the field and aria-describedby links the messages. One shared component turns the errors object into sentences."
