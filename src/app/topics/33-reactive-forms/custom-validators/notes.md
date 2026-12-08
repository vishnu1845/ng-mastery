## Definition

A **custom [[validator|validator]]** is a plain function of type **`ValidatorFn`**: it receives the control and returns **`null`** when the value is valid, or an **errors object** like `{ noSpaces: true }` when it isn't. A **factory** is a function that takes settings and **returns** a validator, like the built-in `Validators.minLength(3)`. You use both exactly like the built-in ones.

## Example

```ts
// SIMPLE
export function noSpaces(control: AbstractControl<string | null>): ValidationErrors | null {
  return /\s/.test(control.value ?? '') ? { noSpaces: 'Use no spaces.' } : null;
}

// FACTORY
export function forbiddenNames(names: string[]): ValidatorFn {
  const blocked = names.map((name) => name.toLowerCase());
  return (control) =>
    blocked.includes((control.value ?? '').toLowerCase())
      ? { forbidden: 'This name is reserved.' }
      : null;
}

username = new FormControl('', {
  nonNullable: true,
  validators: [Validators.required, noSpaces, forbiddenNames(['admin', 'root'])],
});

username.hasError('noSpaces'); // true / false
username.getError('noSpaces'); // 'Use no spaces.'
```

## Key points

- **Measured in the demo** (`required`, `noSpaces`, `startsWithLetter`, `forbiddenNames(['admin', 'root'])`):

  | Value        | `errors`                                                                |
  | ------------ | ----------------------------------------------------------------------- |
  | `''`         | `{"required":true}` only: the custom ones skip empty values             |
  | `'naruto p'` | `{"noSpaces":"Use no spaces."}`                                         |
  | `'ADMIN'`    | `{"forbidden":"\"ADMIN\" is reserved."}`: compared in lower case        |
  | `'9 lives'`  | `noSpaces` **and** `startsWithLetter`: every validator adds its own key |

  `hasError('noSpaces')` was true and `getError('noSpaces')` returned the message. `forbiddenNames(['admin']) === forbiddenNames(['admin'])` was **false**: each factory call makes a new function. A validator that **throws** made `new FormControl(…)` throw.

- **Return `null` for empty values** and leave them to `required`; otherwise one empty field shows several messages.
- **Make the error's value useful:** `true` is enough for a flag, but a message string (or details like `{ requiredLength, actualLength }`) lets a shared [[component|component]] print it. This site's `FieldErrors` prints string values as they are.
- **Keep validators pure:** read the value, return errors. No HTTP (that's an [[async-validator|async validator]]), no changing other controls.
- **Factories for settings:** forbidden lists, a minimum age, a file size. Keep a reference if you'll remove it later (lesson "Built-in Validators").

## Say it like this

"A custom validator is a plain function that gets the control and returns null when the value is valid, or an errors object when it isn't. A factory takes settings and returns a validator. In my demo 'naruto p' gave a noSpaces error, ADMIN matched the forbidden list in lower case, and '9 lives' got two errors at once, one per validator. I return null for empty values so only required reports them, and I put the message in the error's value so one shared component can show it."
