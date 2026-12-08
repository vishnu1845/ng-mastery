## Definition

Angular puts **CSS classes** on form elements that mirror their states, and keeps them up to date: every element with [[ng-model|`ngModel`]] (or `formControlName`), every [[ng-model-group|`ngModelGroup`]] and the `<form>` itself gets **`ng-valid` / `ng-invalid` / `ng-pending`**, **`ng-touched` / `ng-untouched`** and **`ng-dirty` / `ng-pristine`**. The form also gets **`ng-submitted`** after a submit. You style these classes instead of writing state checks in every [[template|template]].

## Example

```scss
// styles/_forms.scss on this site: red once the user had a chance, amber while checking
input.ng-invalid.ng-touched,
.ng-submitted input.ng-invalid {
  border-color: var(--danger);
}

input.ng-pending {
  border-color: var(--warning);
}
```

## Key points

- **Measured in the demo** (an email input inside a `ngModelGroup` fieldset; one step on a fresh form):

  | Step                      | input                                             | fieldset (`ngModelGroup`)   | form                              |
  | ------------------------- | ------------------------------------------------- | --------------------------- | --------------------------------- |
  | On load                   | `ng-untouched ng-pristine ng-invalid`             | same as the input           | same as the input                 |
  | Leave it empty (blur)     | `ng-pristine ng-invalid ng-touched`               | same                        | same                              |
  | Type "naruto@example.dev" | `ng-untouched ng-dirty ng-valid`                  | same                        | same                              |
  | Submit with it empty      | `ng-untouched ng-pristine ng-invalid`             | same: **no `ng-submitted`** | `… ng-invalid` **`ng-submitted`** |
  | Disable the input         | `ng-untouched ng-pristine`: **no validity class** | same                        | same                              |

- **States bubble up:** a touched, dirty or invalid field makes its group and form touched, dirty or invalid too.
- **Only the `<form>` gets `ng-submitted`**, so write `.ng-submitted .ng-invalid` to mark every invalid field after a submit.
- **Disabled means no `ng-valid` and no `ng-invalid`.** Style disabled fields with `:disabled`.
- **Combine classes for the right moment:** `.ng-invalid` alone turns a fresh form red on load. `.ng-invalid.ng-touched` waits until the user leaves the field.
- **`ng-pending`** shows while an [[async-validator|async validator]] runs (lesson "Custom & async [[validator|validator]] [[directive|directives]]").
- **No Bootstrap needed:** a few rules on these classes and `[aria-invalid='true']` cover every form on this site. [[signal-forms|Signal Forms]] don't add these classes by default (topic 35).

## Say it like this

"Angular adds classes that mirror each control's state: ng-valid or ng-invalid, ng-touched or ng-untouched, ng-dirty or ng-pristine, ng-pending during async checks, and ng-submitted on the form after a submit. In my demo, states bubbled from the input to the ngModelGroup fieldset and the form, only the form got ng-submitted, and a disabled input had no validity class at all. I style input.ng-invalid.ng-touched and .ng-submitted input.ng-invalid, so fields turn red only after the user had a chance, and never on page load."
