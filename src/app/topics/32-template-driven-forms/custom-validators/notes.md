## Definition

A **custom [[validator|validator]] [[directive|directive]]** adds your own rule to a [[template-driven-form|template-driven form]], the same way `required` does. It implements **`Validator`** (`validate(control)` returns an errors object or `null`) and registers itself in **`NG_VALIDATORS`**; [[ng-model|`ngModel`]] on the same element collects it. An **[[async-validator|async validator]]** implements **`AsyncValidator`**, returns an [[observable|Observable]] or [[promise|Promise]], and registers in **`NG_ASYNC_VALIDATORS`**. On an [[ng-model-group|`ngModelGroup`]], a validator sees several fields at once: a **[[cross-field-validation|cross-field validator]]**.

## Example

```ts
// SYNC: no spaces
@Directive({
  selector: '[appNoSpaces]',
  providers: [{ provide: NG_VALIDATORS, useExisting: NoSpaces, multi: true }],
})
export class NoSpaces implements Validator {
  validate(control: AbstractControl<string | null>): ValidationErrors | null {
    return /\s/.test(control.value ?? '') ? { noSpaces: 'Use no spaces.' } : null;
  }
}

// ASYNC: ask the server
@Directive({
  selector: '[appUsernameFree]',
  providers: [{ provide: NG_ASYNC_VALIDATORS, useExisting: UsernameFree, multi: true }],
})
export class UsernameFree implements AsyncValidator {
  private readonly api = inject(UsernameApi);
  validate(control: AbstractControl<string | null>) {
    return this.api
      .isTaken(control.value ?? '')
      .pipe(map((taken) => (taken ? { taken: 'That username is taken.' } : null)));
  }
}
```

```html
<input name="username" ngModel required appNoSpaces appUsernameFree />
<fieldset ngModelGroup="passwords" appPasswordsMatch>…</fieldset>
```

## Key points

- **Measured in the demo** (fresh forms; the pretend server answers after 500 ms):

  | Step                                            | Result                                                                            |
  | ----------------------------------------------- | --------------------------------------------------------------------------------- |
  | Username "naruto p"                             | `{"noSpaces":"Use no spaces."}` and **0 server checks**                           |
  | Username "admin", right away                    | status **PENDING**, class `ng-pending`                                            |
  | 600 ms later                                    | INVALID, `{"taken":"That username is taken."}`                                    |
  | "m", "mi", "mik", "mika", "mikasa", 50 ms apart | **5 checks started, 1 answer used**, then VALID                                   |
  | Passwords "secret1" and "secret2"               | the group: `{"mismatch":"The passwords don't match."}`; the confirm field: `null` |

- **Async validators run only when every sync validator passes.** "naruto p" failed `appNoSpaces`, so the server was never asked. Put cheap checks first, as sync validators.
- **A new value cancels the running check:** Angular unsubscribes from the old Observable. With HTTP, the old requests are cancelled, but they were still **sent**. To send fewer, wait first: `timer(300).pipe(switchMap(() => this.api.isTaken(value)))`, or use `updateOn: 'blur'`.
- **While checking**, the control is `PENDING`: `f.valid` and `f.invalid` are both false, and the field gets `ng-pending`. Show "Checking…" and don't treat the form as invalid yet.
- **Cross-field errors live on the group**, not on the fields: show them under the group (the demo's `[errors]="passwords.errors"`).
- **The error's value can be the message** (`{ noSpaces: 'Use no spaces.' }`), so a shared message [[component|component]] can print it.
- **Directive with an input** (`appMinAge="18"`): implement `registerOnValidatorChange(fn)` and call `fn()` when the input changes, so the field is checked again.

## Say it like this

"A custom validator directive implements Validator and registers in NG_VALIDATORS, so ngModel on the same element uses it like required. An async one implements AsyncValidator, returns an Observable, and registers in NG_ASYNC_VALIDATORS. In my demo the async check never ran while a sync rule failed, the field was PENDING with ng-pending during the check, and typing five letters quickly started five checks but used only the last answer. Put on an ngModelGroup, a validator compares fields; the passwords mismatch error lived on the group, not on the confirm field."
