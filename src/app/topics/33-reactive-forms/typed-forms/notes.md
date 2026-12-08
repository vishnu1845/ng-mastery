## Definition

Since Angular 14, [[reactive-form|reactive forms]] are **typed**: each `FormControl<T>` knows its value type, inferred from the start value, and a [[form-group|`FormGroup`]] knows its controls. The compiler catches a wrong value type, a typo in a control name, or `setValue()` with a missing key. **`form.value` is `Partial<…>`**, because disabled controls are left out; **`getRawValue()`** returns the complete type. **`FormRecord`** is a group with keys known only at runtime; **`UntypedFormGroup`** turns the types off.

## Example

```ts
const profile = new FormGroup({
  name: new FormControl('Naruto', { nonNullable: true }), // FormControl<string>
  age: new FormControl(30), // FormControl<number | null>
});

profile.value; // Partial<{ name: string; age: number | null }>
profile.value.name; // string | undefined
profile.getRawValue(); // { name: string; age: number | null }

profile.controls.name.setValue(5); // ❌ compile error: number into string
profile.controls.nmae; // ❌ compile error: no such control
profile.setValue({ name: 'Goku' }); // ❌ compile error: age missing

// keys from data: all controls have the same type
const consents = new FormRecord({ email: new FormControl(true, { nonNullable: true }) });
consents.addControl('sms', new FormControl(false, { nonNullable: true }));
```

## Key points

- **Checked by the compiler on every build** (`typed-checks.ts` in the Code tab):

  | Expression                                                 | Type                                                             |
  | ---------------------------------------------------------- | ---------------------------------------------------------------- |
  | `new FormControl('Naruto', { nonNullable: true })`         | `FormControl<string>`                                            |
  | `new FormControl(30)`                                      | `FormControl<number \| null>`                                    |
  | `form.value`                                               | `Partial<{ name: string; age: number \| null; tags: string[] }>` |
  | `form.getRawValue()`                                       | `{ name: string; age: number \| null; tags: string[] }`          |
  | `fb.group({ city: 'Pune' }).controls.city`                 | `FormControl<string \| null>`                                    |
  | `new FormRecord({ email: … })`                             | `FormRecord<FormControl<boolean>>`                               |
  | `new UntypedFormGroup(…).value`, `new FormControl().value` | `any`                                                            |

- **Measured: the runtime reasons behind the types:**

  | Code                                                           | Result                                                     |
  | -------------------------------------------------------------- | ---------------------------------------------------------- |
  | `age.disable(); form.value`                                    | `{"name":"Naruto","tags":["angular"]}`: **age is missing** |
  | `age.disable(); form.getRawValue()`                            | `{"name":"Naruto","age":30,"tags":["angular"]}`            |
  | `name.reset()` (nonNullable) / `age.reset()` (nullable)        | `"Naruto"` / **`null`**                                    |
  | `consents.addControl('sms', …)`, then `removeControl('email')` | `{"email":true,"sms":false}`, then `{"sms":false}`         |
  | `new UntypedFormGroup(…).get('typo')?.value`                   | `undefined`: no compile error                              |

- **Why `| null`:** a plain [[form-control|`FormControl`]] can be reset to `null`, so its type says so. `nonNullable` removes it.
- **Why `Partial`:** disabled controls disappear from `value`. For a save request, use `getRawValue()` when you want every field.
- **No start value means `any`:** `new FormControl()` is untyped. Give a start value, or a type: `new FormControl<string | null>(null)`.
- **Migrating old code:** `ng update` turned old forms into `UntypedFormGroup`/`UntypedFormControl`; replace them with typed ones file by file.

## Say it like this

"Since Angular 14, reactive forms are typed: a FormControl infers its type from the start value, and a FormGroup knows its controls, so the compiler catches a number in a string control, a typo in a control name, or setValue with a missing key. form.value is Partial because disabled controls are left out: in my demo, disabling age removed it from value, while getRawValue kept it. FormRecord is for keys that come from data, and UntypedFormGroup turns the types off."
