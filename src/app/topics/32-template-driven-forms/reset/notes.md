## Definition

A [[template-driven-form|template-driven form]] has two ways to reset. **`f.reset(value?)`** (from the form's [[form-group|`FormGroup`]]) sets the values (to `null`, or to the values you pass) and makes every control pristine and untouched. **`f.resetForm(value?)`** does the same **and clears `submitted`**. A `<button type="reset">` calls `resetForm()`.

## Example

```html
<form #f="ngForm" (ngSubmit)="save(f.value)">
  <input name="name" [(ngModel)]="name" required />
  <input name="city" ngModel />

  <button type="submit">Save</button>
  <button type="reset">Clear</button>
  <!-- resetForm(): values null, submitted false -->
</form>
```

```ts
// after a successful save: start again with empty strings, not nulls
this.ngForm().resetForm({ name: '', city: '' });
```

## Key points

- **Measured in the demo** (submit with Name empty, type "Goku" and "Goa", then reset):

  | Reset with                                      | `f.value`                         | `name()` signal | `submitted` | Form classes                           |
  | ----------------------------------------------- | --------------------------------- | --------------- | ----------- | -------------------------------------- |
  | `f.reset()`                                     | `{"name":null,"city":null}`       | **`null`**      | **true**    | still **`ng-submitted`**, `ng-invalid` |
  | `f.resetForm()`                                 | `{"name":null,"city":null}`       | `null`          | false       | `ng-invalid`                           |
  | `f.resetForm({ name: 'Naruto', city: 'Pune' })` | `{"name":"Naruto","city":"Pune"}` | "Naruto"        | false       | `ng-valid`                             |
  | `<button type="reset">`                         | `{"name":null,"city":null}`       | `null`          | false       | `ng-invalid`                           |

  In every case [[touched|`touched`]] and [[dirty|`dirty`]] went back to false.

- **The `reset()` bug:** `submitted` stays true, so `.ng-submitted .ng-invalid` styles and "touched or submitted" messages show at once on the fresh form. In the live demo the empty Name field turned red right after `f.reset()`. After a submit, use `resetForm()`.
- **Values become `null`, not `''`:** the two-way bound [[signal|signal]] became `null` too. Type such signals `string | null`, or pass the empty values: `resetForm({ name: '' })`.
- **`<button type="reset">`** is the simplest "Clear" button: the form's native `reset` event calls `resetForm()`.
- **Reset after saving**, not before: read `f.value` (or your signals) first.

## Say it like this

**Q: What is the difference between reset() and resetForm()?**

"Both set the values to null, or to values I pass, and make every control pristine and untouched. resetForm() also clears the form's submitted state. With reset() after a failed submit, the form stays submitted, so empty fields turn red again immediately. A reset button should call resetForm()."
