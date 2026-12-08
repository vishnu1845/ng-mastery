## Definition

**`setValue()`** replaces the whole value of a group or array and is **strict**: it needs a value for **every** control and **no unknown keys**, or it throws. **`patchValue()`** changes **only the keys you give** and ignores unknown ones. On reading: **`value`** leaves out **disabled** controls, **`getRawValue()`** includes them.

## Example

```ts
form = new FormGroup({
  name: new FormControl('Naruto', { nonNullable: true }),
  email: new FormControl('naruto@example.dev', { nonNullable: true }),
  role: new FormControl('viewer', { nonNullable: true }),
});

form.setValue({ name: 'Goku', email: 'goku@example.dev', role: 'admin' }); // ✅ all keys
form.setValue({ name: 'Goku' }); // ❌ NG01002
form.patchValue({ name: 'Goku' }); // ✅ only name
form.patchValue(serverUser); // ✅ extra keys ignored

form.patchValue({ name: 'Goku' }, { emitEvent: false }); // no valueChanges

form.controls.email.disable();
form.value; // { name, role }        (no email)
form.getRawValue(); // { name, email, role }
```

## Key points

- **Measured in the demo** (a fresh form each time):

  | Code                                              | Result                                                                        |
  | ------------------------------------------------- | ----------------------------------------------------------------------------- |
  | `setValue({ name, email, role })`                 | all three changed; `valueChanges` fired **once**                              |
  | `setValue({ name: 'Goku' })`                      | **throws NG01002**: "Must supply a value for form control with name: 'email'" |
  | `setValue({ …all three, id: 7 })`                 | **throws NG01001**: "Cannot find form control with name: 'id'"                |
  | `patchValue({ name: 'Goku' })`                    | name changed, the rest kept; fired once                                       |
  | `patchValue({ name: 'Goku', id: 7 })`             | `id` ignored                                                                  |
  | `patchValue(…, { emitEvent: false })`             | changed, `valueChanges` fired **0** times                                     |
  | `email.disable()`: `value` vs `getRawValue()`     | `{"name":"Naruto","role":"viewer"}` vs all three                              |
  | `patchValue({ name: 'Goku' })`, then `form.dirty` | **false**: only the user makes a form dirty                                   |

- **In production the messages are cut** to "NG01002" and "NG01001", so learn the codes.
- **When to use which:** `setValue()` when you mean "replace everything" and want a loud error if the shape drifts; `patchValue()` for partial updates and for server objects with extra fields.
- **For an edit form, prefer `reset(value)`**: it sets the values like `setValue` and also clears touched and dirty from the last edit (lesson "CRUD with a [[reactive-form|reactive form]]").
- **`emitEvent: false`** stops [[value-changes|`valueChanges`]] and `statusChanges`, useful when code sets a value inside a `valueChanges` subscription (no loop). The value and status still update.

## Say it like this

"setValue replaces the whole value and is strict: every control needs a value and unknown keys aren't allowed. In my demo a partial object threw NG01002, and a server object with an extra id threw NG01001. patchValue changes only the keys I give and ignores unknown ones, so it's the safe choice for partial updates and server data. On reading, value leaves out disabled controls while getRawValue includes them. And emitEvent false changes the value without firing valueChanges, which helps avoid loops in subscriptions."
