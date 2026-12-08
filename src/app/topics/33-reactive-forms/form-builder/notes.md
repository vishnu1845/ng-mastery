## Definition

**`FormBuilder`** is a [[service|service]] that builds the same [[form-group|`FormGroup`]], [[form-control|`FormControl`]] and [[form-array|`FormArray`]] objects with less code: `fb.group({ name: ['', Validators.required] })`. A plain value becomes a control; an array means `[value, validators]`. **`fb.nonNullable`** (or `inject(NonNullableFormBuilder)`) makes every control **non-nullable**: `reset()` goes back to the **start value** instead of `null`, and the types have no `| null`.

## Example

```ts
export class SignupForm {
  private readonly fb = inject(NonNullableFormBuilder); // or inject(FormBuilder).nonNullable

  readonly signup = this.fb.group({
    name: ['Naruto', [Validators.required, Validators.minLength(2)]], // [value, validators]
    plan: 'free', // just a value
    address: this.fb.group({ city: '' }),
    phones: this.fb.array([this.fb.control('')]),
  });
}

// the same without FormBuilder
new FormControl('Naruto', { nonNullable: true, validators: [Validators.required] });
```

## Key points

- **Measured in the demo** (change the values, then `reset()`):

  | Built with                                                 | After `reset()`                                                            |
  | ---------------------------------------------------------- | -------------------------------------------------------------------------- |
  | `new FormControl('Naruto')`                                | **`null`**                                                                 |
  | `new FormControl('Naruto', { nonNullable: true })`         | `"Naruto"` (its `defaultValue`)                                            |
  | `fb.group({ name: 'Naruto', plan: 'free' })`               | **`{"name":null,"plan":null}`**                                            |
  | `fb.nonNullable.group({ name: 'Naruto', plan: 'free' })`   | `{"name":"Naruto","plan":"free"}`                                          |
  | `inject(NonNullableFormBuilder).group({ name: 'Naruto' })` | `{"name":"Naruto"}`                                                        |
  | `reset({ name: 'Mikasa' })`, then `reset()`                | "Mikasa", then back to "Naruto": `reset(value)` doesn't change the default |

- **FormBuilder creates the same classes:** `fb.group(…)` is an ordinary `FormGroup`; `['', Validators.required]` became a `FormControl` with that [[validator|validator]].
- **Use `nonNullable` by default.** A `null` after reset surprises [[template|templates]] and APIs (`name.trim()` crashes), and it forces `string | null` types everywhere (lesson "Typed forms").
- **`fb.control()`** gives options the array form can't: `this.fb.control('', { validators, updateOn: 'blur' })`.
- **Inject it in a field initializer** (`inject(NonNullableFormBuilder)`), so the form can be a `readonly` field too.

## Say it like this

"FormBuilder is a service that builds the same FormGroups and FormControls with less code: a plain value becomes a control, and an array means value plus validators. The important part is nonNullable. In my demo a normal FormControl started as Naruto went to null after reset, and fb.group reset both fields to null. With fb.nonNullable, or by injecting NonNullableFormBuilder, reset went back to the start values, and the types lost the null. So I inject NonNullableFormBuilder by default, and use fb.control when I need options like updateOn."
