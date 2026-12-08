## Definition

A **CRUD form** uses **one [[reactive-form|reactive form]]** to **create** and **edit** records: "New" resets it to empty start values, "Edit" fills it with a record, "Save" sends a `POST` or a `PUT` depending on whether an id is being edited, and the list updates from the server's answer. The details that make it solid: **`reset(record)`** to open a record, **`markAllAsTouched()`** on an invalid submit, a **saving** state, and **keeping the user's input** when the server fails.

## Example

```ts
readonly form = this.fb.group({            // NonNullableFormBuilder
  name: ['', [Validators.required, Validators.minLength(2)]],
  email: ['', [Validators.required, Validators.email]],
  role: this.fb.control<User['role']>('viewer'),
  city: ['', Validators.required],
});
readonly editingId = signal<number | null>(null);
readonly saving = signal(false);

edit(user: User) {
  const { id, ...fields } = user;
  this.editingId.set(id);
  this.form.reset(fields);                 // values + clean touched/dirty
}

save() {
  if (this.form.invalid) {
    this.form.markAllAsTouched();          // show every message
    return;
  }
  const id = this.editingId();
  const fields = this.form.getRawValue();
  const request = id ? this.http.put<User>(`api/users/${id}`, fields) : this.http.post<User>('api/users', fields);
  this.saving.set(true);
  request.pipe(finalize(() => this.saving.set(false))).subscribe({
    next: (saved) => { /* update the list, then */ this.startNew(); },
    error: () => this.message.set("Couldn't save. Your changes are still here."),
  });
}
```

## Key points

- **Measured in the demo** (the mock API answers in 400 ms):

  | Case                                                           | Result                                                                                  |
  | -------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
  | Edit Naruto, change her name, then open Goku with `patchValue` | name "Goku", **dirty true, touched true**: Goku looks edited already                    |
  | The same with `reset(goku)`                                    | dirty false, touched false                                                              |
  | Press Create user with the form empty                          | **no request**; all touched; 3 messages; focus moved to Name                            |
  | Fill and create                                                | saving true while waiting; `POST api/users → ok`; list 8 → 9; form back to start values |
  | Edit, rename, save with a forced 500                           | `PUT api/users/1?fail=500 → 500`; name still "Renamed", still dirty; an error message   |

- **Open records with `reset(record)`, not `patchValue`:** both set the values, but only `reset` clears touched and dirty from the previous record.
- **Strip the id:** `const { id, ...fields } = user` keeps `reset` and `setValue` from meeting an unknown key (NG01001 with `setValue`).
- **On an invalid submit,** `markAllAsTouched()` shows every message, and focus moves to the first invalid field. Don't disable the button for invalid forms; disable it only while **saving**, so a double click can't send twice.
- **On a server error, change nothing in the form:** the user fixes or retries without retyping.
- **`form.dirty`** drives an "Unsaved changes" hint and a `canDeactivate` [[route-guard|guard]] (topic 31).

## Say it like this

"For CRUD I use one reactive form to create and edit. New resets it, Edit calls reset with the record minus its id, and Save sends a POST or a PUT. In my demo, opening a second record with patchValue left the form dirty and touched from the first one, while reset cleaned it. An invalid submit sent no request, marked everything touched and focused the first field. When the server returned 500, the form kept the user's input and showed an error."
