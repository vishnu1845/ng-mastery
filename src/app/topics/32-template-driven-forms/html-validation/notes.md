## Definition

In a [[template-driven-form|template-driven form]], you add **validation with plain [[html-attribute|HTML attributes]]**: `required`, `minlength`, `maxlength`, `pattern`, `email`, `min` and `max`. `FormsModule` has a **validator [[directive|directive]]** for each one, so the attribute adds an Angular validator to the [[ng-model|`ngModel`]] on the same input. A failing validator puts a key in the control's **`errors`** object, with details. Angular also adds **`novalidate`** to the form, so the browser's own popups don't fight with yours.

## Example

```html
<form #f="ngForm">
  <input name="username" ngModel required minlength="3" #username="ngModel" />
  <input name="code" ngModel pattern="[A-Z]{3}" />
  <!-- means ^[A-Z]{3}$ -->
  <input name="email" type="email" ngModel email />
  <!-- `email` is the validator -->
  <input name="qty" type="number" ngModel min="1" max="10" />
  <input name="terms" type="checkbox" ngModel required />
  <!-- must be checked -->

  @if (username.errors?.['minlength']; as e) {
  <p>At least {{ e.requiredLength }} characters (now {{ e.actualLength }}).</p>
  }
</form>
```

## Key points

- **Measured in the demo** (one value into one input, fresh form each time):

  | Attribute                        | Value                       | `errors`                                                            |
  | -------------------------------- | --------------------------- | ------------------------------------------------------------------- |
  | `required`                       | `'   '` (three spaces)      | **`null`**: spaces count as a value                                 |
  | `minlength="3"`                  | `''`                        | **`null`**: empty is `required`'s job                               |
  | `minlength="3"`                  | `'ab'`                      | `{"minlength":{"requiredLength":3,"actualLength":2}}`               |
  | `maxlength="5"`                  | typing `abcdefg`            | **the browser stops at "abcde"**                                    |
  | `maxlength="5"`                  | `'abcdefg'` set from code   | `{"maxlength":{"requiredLength":5,"actualLength":7}}`               |
  | `pattern="[A-Z]{3}"`             | `'ABCD'`                    | `{"pattern":{"requiredPattern":"^[A-Z]{3}$","actualValue":"ABCD"}}` |
  | `email`                          | `'naruto@example'` (no dot) | `null`: the HTML standard allows it                                 |
  | `email`                          | `'naruto'`                  | `{"email":true}`                                                    |
  | `type="email"`, no `email`       | `'naruto'`                  | **`null`**: `type` alone adds no Angular validator                  |
  | `type="number" min="1" max="10"` | `'11'`                      | `{"max":{"max":10,"actual":11}}`                                    |
  | `type="checkbox" required`       | unchecked                   | `{"required":true}`; checked: `null`                                |

- **The form got `novalidate`**, yet the browser's `checkValidity()` still said false: the attributes keep working for the browser, Angular just stops its popups. Add **`ngNativeValidate`** to the form to keep the browser's popups.
- **A string `pattern` is anchored:** Angular wraps it in `^…$`, so it must match the whole value.
- **To reject blank text**, add a `pattern` like `.*\S.*` or a custom validator; `required` only rejects empty strings, `null` and `undefined`.
- **`email` is loose on purpose:** it follows the HTML standard. For stricter rules, add a `pattern`.
- **Bind the values** when they change: `[minlength]="minChars()"`, `[required]="isCompany()"`. Each directive re-validates when its input changes.

## Say it like this

"In template-driven forms I validate with HTML attributes like required, minlength, pattern and email; FormsModule turns each one into an Angular validator, and failures appear in the control's errors object with details like requiredLength. Angular also adds novalidate to the form. My demo showed some surprises: three spaces pass required, an empty value passes minlength, type email alone validates nothing, a pattern is anchored so ABCD fails [A-Z]{3}, and the email validator accepts naruto@example. The browser itself stops typing at maxlength."
