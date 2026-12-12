## Definition

Every field, and the form itself, exposes its **state as [[signal|signals]]**: **`value()`**, **`valid()`**, **`invalid()`**, **`pending()`**, **`errors()`**, **`errorSummary()`**, **`touched()`**, **`dirty()`**, **`disabled()`**, **`hidden()`**, **`readonly()`**, **`required()`** and more. Call the field to get them: `form.email().touched()`. They update by themselves and combine up the tree: a touched or invalid field makes the root touched or invalid. Methods like **`markAsTouched()`**, **`reset()`** and **`focusBoundControl()`** change or use that state.

## Example

<!-- prettier-ignore -->
```html
<input [formField]="contact.email" />
@if (contact.email().touched() && contact.email().invalid()) {
  <p>{{ contact.email().errors()[0].message }}</p>
}
<button [disabled]="contact().invalid()">Send</button>
```

```ts
contact().markAsTouched(); // show every message (e.g. on submit)
contact().reset(); // touched and dirty back to false; the model keeps its values
contact.email().focusBoundControl(); // focus the input bound to this field
contact.email().getError('required'); // the first error of that kind, or undefined
```

## Key points

- **Measured in the demo** (email required + email, name "Naruto"; one step on a fresh form):

  | Step                                     | email: valid / touched / dirty | root: valid / touched / dirty                      |
  | ---------------------------------------- | ------------------------------ | -------------------------------------------------- |
  | On load                                  | false / false / false          | false / false / false                              |
  | Focus the email input                    | false / **false** / false      | false / false / false                              |
  | Focus, then leave it                     | false / **true** / false       | false / true / false                               |
  | Type "a", then delete it                 | false / false / **true**       | false / false / true                               |
  | Set the email from code (`model.update`) | true / false / **false**       | true / false / false                               |
  | `contact().markAsTouched()`              | false / true / false           | false / true / false                               |
  | Type, blur, then `contact().reset()`     | true / false / false           | true / false / false; the **model keeps** "x@y.in" |

  `getError('required')` returned the error with its `fieldTree` pointing back to `contact.email`; `focusBoundControl()` moved focus to the email input.

- **Same meanings as the other APIs:** touched on blur, dirty on user changes only (code doesn't dirty), states bubble to the root.
- **`reset()` doesn't touch the data:** it clears touched and dirty. To clear values, set the model (or pass a value: `reset(value)`).
- **`valid()` is not `!invalid()`:** while an async check runs, both are false (`pending()` is true).
- **Signals, so no subscriptions:** use the states in [[computed|`computed()`]], [[effect|`effect()`]] or the [[template|template]] directly; [[onpush|OnPush]] and [[zoneless|zoneless]] just work.

## Say it like this

"In Signal Forms every field, and the form itself, exposes its state as signals: value, valid, invalid, pending, errors, touched, dirty, disabled and more. I call the field to get them, and they combine up the tree. In my demo focusing alone didn't touch the field, blur did, typing and deleting made it dirty, and setting the value from code didn't. markAsTouched on the root touched every field, and reset cleared touched and dirty but kept the model's values. Being signals, they need no subscriptions."
