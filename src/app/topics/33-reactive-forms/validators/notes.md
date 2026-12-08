## Definition

**`Validators`** holds the built-in [[validator|validator]] functions for [[reactive-form|reactive forms]]: `required`, `requiredTrue`, `email`, `minLength`, `maxLength`, `min`, `max`, `pattern`, `nullValidator` and `compose`. You pass them when creating a control (one, or an array), and you can change them later with **`addValidators()`**, **`removeValidators()`**, **`setValidators()`** and **`clearValidators()`**, followed by **`updateValueAndValidity()`**.

## Example

```ts
const email = new FormControl('', [Validators.required, Validators.email]);

// RUNTIME CHANGES: keep the same function reference, then re-validate
const required = Validators.required;
business.valueChanges.subscribe((isBusiness) => {
  if (isBusiness) company.addValidators(required);
  else company.removeValidators(required);
  company.updateValueAndValidity();
});
```

## Key points

- **Measured in the demo** (one validator, one value):

  | Validator                                     | Value              | `errors`                                                    |
  | --------------------------------------------- | ------------------ | ----------------------------------------------------------- |
  | `required`                                    | `'   '`            | `null`: spaces count                                        |
  | `required`                                    | `false`            | `null`: only `requiredTrue` wants true                      |
  | `required`                                    | `[]`               | `{"required":true}`: an empty array counts as empty         |
  | `requiredTrue`                                | `false`            | `{"required":true}`                                         |
  | `minLength(3)`                                | `['a', 'b']`       | `{"minlength":…"actualLength":2}`: arrays have a length too |
  | `minLength(3)`                                | `12` (a number)    | `null`: numbers have no length                              |
  | `pattern('[A-Z]{3}')` (a string)              | `'ABCD'`           | error: a string is anchored as `^[A-Z]{3}$`                 |
  | `pattern(/[A-Z]{3}/)` (a RegExp)              | `'ABCD'`           | **`null`**: a RegExp is used as written, not anchored       |
  | `min(18)`                                     | `'17'` (a string)  | `{"min":{"min":18,"actual":"17"}}`                          |
  | `min(18)`                                     | `''`               | `null`: empty is `required`'s job                           |
  | `email`                                       | `'naruto@example'` | `null`                                                      |
  | `[required, minLength(3), pattern('[0-9]+')]` | `'ab'`             | **both** `minlength` and `pattern`: every validator runs    |

- **Measured: changing validators:**

  | Code                                                                  | Result                                                         |
  | --------------------------------------------------------------------- | -------------------------------------------------------------- |
  | `addValidators(required)` on `''`                                     | still VALID until `updateValueAndValidity()`, then INVALID     |
  | `removeValidators(Validators.minLength(3))`                           | **not removed**: `minLength(3)` makes a new function each call |
  | `const min3 = minLength(3)` … `removeValidators(min3)`                | removed, VALID                                                 |
  | `hasValidator(Validators.required)`, `hasValidator(Validators.email)` | true, true: these two are single functions                     |
  | `setValidators(email)` on a control that had `required`               | `required` is gone: `setValidators` replaces all               |

- **Re-validate after changing validators:** `add`, `remove`, `set` and `clear` don't run them. Call `updateValueAndValidity()`.
- **Keep a reference** to factory validators (`minLength(3)`, `pattern(…)`) you may remove later. `required`, `requiredTrue`, `email` and `nullValidator` are plain functions, so they always match.
- **Prefer a string `pattern`**, or add `^…$` to a RegExp yourself.
- **Conditional rules** (a field required only sometimes): add/remove on [[value-changes|`valueChanges`]], as in the demo, or write one group validator that checks both fields (lesson "Cross-field validators").

## Say it like this

"Validators holds the built-in validators: required, requiredTrue, email, minLength, maxLength, min, max and pattern. In my demo some edge cases stood out: spaces pass required but an empty array fails it, a string pattern is anchored while a RegExp pattern isn't, and all validators run together, so one value can have several errors. Validators can change at runtime with addValidators and removeValidators, but two things bite: nothing re-validates until updateValueAndValidity, and removing Validators.minLength(3) failed because each call makes a new function, so I keep a reference."
