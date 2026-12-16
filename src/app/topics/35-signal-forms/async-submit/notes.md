## Definition

**Async validation** in [[signal-forms|Signal Forms]] is built on **[[resource|resources]]**: **`validateHttp(path, { request, onSuccess, onError })`** creates an `httpResource` from the field's value and maps the response to errors; **`validateAsync`** does the same with any resource. It runs only when the sync rules pass, and the field is **`pending()`** meanwhile. **`debounce(path, ms)`** delays the model update (and the check) until typing pauses. **`submit(form, action)`** (or a `submission` option with `[formRoot]`) marks every field touched, runs the async **action only if the form is valid**, tracks **`submitting()`**, and puts errors the action returns onto fields.

## Example

```ts
readonly register = form(this.model, (path) => {
  required(path.name);
  debounce(path.name, 300);
  validateHttp(path.name, {
    request: ({ value }) => (value() ? `api/users?name=${encodeURIComponent(value())}` : undefined),
    onSuccess: (users: User[]) => (users.length ? { kind: 'taken', message: 'That name is taken.' } : undefined),
    onError: () => ({ kind: 'checkFailed', message: "Couldn't check the name." }),
  });
  email(path.email);
}, {
  submission: {
    action: async (field) => {
      try {
        await firstValueFrom(this.http.post('api/users', field().value()));
        return undefined;
      } catch {
        return { kind: 'server', message: 'That email is already registered.', fieldTree: field.email };
      }
    },
  },
});
```

```html
<form [formRoot]="register">… <button [disabled]="register().submitting()">Register</button></form>
```

## Key points

- **Measured in the demo** (the mock API answers in 400 ms):

  | Case                                    | Result                                                                                                             |
  | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
  | Type "Naruto Uzumaki" (exists)          | the model still `""` at once (debounce); at 350 ms the model has it and the field is **pending**; at 1 s `[taken]` |
  | Type "Kakashi Hatake" (free), 1 s later | valid, no errors                                                                                                   |
  | `submit()` with the form empty          | returned **false**; the action **never ran**; every field touched                                                  |
  | A valid form, `submit()`                | `submitting()` true while waiting; returned **true**; "Registered Rock Lee"                                        |
  | The server answers 409                  | returned false; the email field got "That email is already registered."; **editing the email cleared it**          |
  | A native submit event on `[formRoot]`   | the `submission` action ran once                                                                                   |

- **The request function returns `undefined`** to skip the check (an empty name).
- **Debounce delays the model, not just the request:** [[model|`model()`]] changes after the pause. Read the input's text from `controlValue()` if you need it immediately.
- **Server errors land on fields:** return errors from the action, with `fieldTree` to target one; they disappear when that field changes.
- **No manual "is it valid?" check before saving:** `submit()` does it, and marks everything touched so messages show.

## Say it like this

**Q: How do async validation and submit work in Signal Forms?**

"validateHttp creates an HTTP request from a field's value and maps the response to errors, and debounce waits for a pause first. submit() marks every field touched and runs my save action only if the form is valid, tracking submitting. Errors the server returns can be placed on the right field."
