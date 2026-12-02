## Definition

**`[ngModelOptions]`** configures one [[ng-model|`ngModel`]]. **`updateOn`** decides **when** the typed text reaches the control and the model, and so when validation runs: on every keystroke (`'change'`, the default), when focus **leaves** the field (`'blur'`), or when the form is **submitted** (`'submit'`). The other options are **`standalone: true`** (not part of the form) and **`name`** (the control's name, instead of the `name` attribute).

## Example

```html
<!-- one field -->
<input name="username" [(ngModel)]="username" [ngModelOptions]="{ updateOn: 'blur' }" required />

<!-- every field of the form (a field's own option still wins) -->
<form #f="ngForm" [ngFormOptions]="{ updateOn: 'blur' }">…</form>

<!-- not part of the form -->
<input type="checkbox" [(ngModel)]="remember" [ngModelOptions]="{ standalone: true }" />
```

## Key points

- **Measured in the demo** (three fields, each required with at least 3 characters, fresh forms):

  | After                           | `'change'`   | `'blur'`        | `'submit'`      |
  | ------------------------------- | ------------ | --------------- | --------------- |
  | Typing "abc" in all three       | "abc", valid | **"", invalid** | **"", invalid** |
  | …then leaving each field (blur) | "abc", valid | "abc", valid    | **"", invalid** |
  | …or then submitting (no blur)   | "abc", valid | **"", invalid** | "abc", valid    |

- **Validation follows the value:** until the update, the control still holds the old value, so its errors are about the old value too.
- **Submit updates only the `'submit'` fields:** in the last row, the `'blur'` field still held "".
- **When to use `'blur'`:** expensive or [[async-validator|async validators]] (one check per field visit instead of per keystroke), and fields where errors while typing would annoy (an email address).
- **When to use `'submit'`:** long forms that should be checked once; combine with "touched or submitted" messages.
- **The model is late too:** with `'blur'`, a computed [[signal|signal]] based on the model doesn't change while the user types. Don't use it for search boxes that should react as you type.

## Say it like this

"ngModelOptions configures one ngModel. updateOn decides when the typed text reaches the control and the model, and therefore when validation runs: change on every keystroke, blur when focus leaves, or submit. In my demo after typing abc, only the change field had the value; the blur and submit fields still held an empty string and were invalid. Leaving the fields updated the blur one; submitting updated only the submit one. I use blur for expensive or async validators, and ngFormOptions to set it for a whole form."
