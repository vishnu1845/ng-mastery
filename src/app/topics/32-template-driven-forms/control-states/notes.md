## Definition

Every control, group and form tracks the same **states**:

- **Validity** (`status`): `VALID`, `INVALID`, `PENDING` (an [[async-validator|async validator]] is running) or `DISABLED`.
- **[[touched|`touched`]] / `untouched`:** has focus ever **left** the field (blur)?
- **[[dirty|`dirty`]] / `pristine`:** has the **user** ever changed the value?
- **`submitted`:** on the form only: has the user pressed submit?

They answer different questions: validity says if the value is right, the others say whether it's time to tell the user.

## Example

<!-- prettier-ignore -->
```html
<input name="name" [(ngModel)]="name" required minlength="3" #field="ngModel" />

{{ field.status }} {{ field.valid }} {{ field.touched }} {{ field.dirty }}
{{ f.submitted }} {{ f.value | json }}

<button (click)="field.control.markAsTouched()">markAsTouched()</button>
<button (click)="field.control.markAsPristine()">markAsPristine()</button>
```

## Key points

- **Measured in the demo** (a required name, at least 3 characters; one step on a fresh form):

  | Step                         | `status`     | `touched` | `dirty`   | `f.value`         | `f.submitted` |
  | ---------------------------- | ------------ | --------- | --------- | ----------------- | ------------- |
  | Nothing yet                  | INVALID      | false     | false     | `{"name":""}`     | false         |
  | Focus the field              | INVALID      | **false** | false     | `{"name":""}`     | false         |
  | Focus, then leave it         | INVALID      | **true**  | false     | `{"name":""}`     | false         |
  | Type "a", then delete it     | INVALID      | false     | **true**  | `{"name":""}`     | false         |
  | `name.set('Goku')` from code | VALID        | false     | **false** | `{"name":"Goku"}` | false         |
  | Submit with the field empty  | INVALID      | false     | false     | `{"name":""}`     | **true**      |
  | Disable it                   | **DISABLED** | false     | false     | `{"name":""}`     | false         |

- **Focus alone doesn't touch:** `touched` turns true on **blur**.
- **`dirty` never turns back by itself:** typing "a" and deleting it leaves the same value, but the field stays dirty. Only `markAsPristine()` or a reset clears it.
- **Code doesn't make a field dirty:** setting the model from code kept it pristine. `dirty` means "the user changed it".
- **Submitting doesn't touch the fields:** `f.submitted` turns true, the fields stay untouched. That's why error rules check "touched **or** submitted".
- **A disabled control is neither valid nor invalid** (both false), and its [[validator|validators]] don't count. `f.value` leaves disabled controls out, unless every control is disabled: then the whole form is disabled and keeps them all, as measured here with one field.
- **In the class**, read them from `viewChild.required(NgForm)` or `viewChild.required(NgModel)`. They are plain properties, not [[signal|signals]]; to react to changes, listen to `control.events` (topic 33).

## Say it like this

"Every control tracks validity, touched, dirty and, on the form, submitted. Touched means focus left the field, so in my demo focusing alone changed nothing; blur did. Dirty means the user changed the value, and it never turns back: typing a and deleting it left the field dirty. Setting the value from code kept it pristine. Submitting set submitted but left every field untouched, which is why I show errors when touched or submitted. A disabled control was neither valid nor invalid, its status was DISABLED."
