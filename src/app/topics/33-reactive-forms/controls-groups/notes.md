## Definition

In **reactive forms** (`ReactiveFormsModule`) you build the form **model in the class**: a **[[form-control|`FormControl`]]** for each field, grouped in a **`FormGroup`** (groups can nest). The [[template|template]] only **connects** elements to that model: `[formGroup]` on the form, `formControlName` on each input, `formGroupName` for a nested group, or `[formControl]` for a single control with no group. The model exists before any template renders, and every change is **synchronous**.

## Example

```ts
@Component({
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="profile">
      <input formControlName="name" />
      <input formControlName="email" />
      <fieldset formGroupName="address">
        <input formControlName="city" />
      </fieldset>
    </form>
    <input [formControl]="search" />
    <!-- a control on its own -->
  `,
})
export class ProfileForm {
  readonly profile = new FormGroup({
    name: new FormControl('Naruto', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    address: new FormGroup({ city: new FormControl('Pune') }),
  });
  readonly search = new FormControl('');
}
```

## Key points

- **Measured in the demo** (production build):

  | What                                                       | Result                                                                                                                          |
  | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
  | `profile.value` with **no template rendered**              | `{"name":"Naruto","email":"","address":{"city":"Pune"}}`                                                                        |
  | `setValue('Goku')`, read the input before change detection | the input already shows "Goku"                                                                                                  |
  | Type "x@y.in" in Email, read the model at once             | email "x@y.in", valid true                                                                                                      |
  | `get('address.city')` and `controls.address.controls.city` | both "Pune"; `get('address.town')` is `null`                                                                                    |
  | A `FormGroup` used with no template at all                 | works: value, `dirty`, `touched`                                                                                                |
  | `formControlName="emial"` (the group has `email`)          | NG01055 in every build; development adds "Cannot find control with path: 'emial'. Controls that do exist at this level: email." |
  | `formControlName` with no `[formGroup]` around it          | development: **NG01050**; production: a `TypeError` about `addControl`                                                          |

- **Synchronous both ways:** typing updates the model at once, and `setValue()` writes to the input at once. [[template-driven-form|Template-driven forms]] wait a microtask for both (topic 32).
- **The model is plain [[typescript|TypeScript]]:** you can test it without rendering anything, build it from data, and share it between [[component|components]].
- **Prefer `controls.address.controls.city`** over `get('address.city')`: it is typed and a typo fails at compile time. `get()` takes a string and returns `null` for a wrong path.
- **Typos in `formControlName` fail only at runtime.** Since v22.3 every build throws NG01055, and development builds name the controls that do exist (before, production threw a cryptic `TypeError`). Test every form at least once.
- **`[formControl]`** binds one control directly: search boxes, filters, a single setting.

## Say it like this

**Q: What are FormControl and FormGroup in reactive forms?**

"In reactive forms I build the form model in the class: each field is a FormControl, and a FormGroup groups them, and groups can nest. The template only connects to it with formGroup and formControlName. Because the model is plain TypeScript, it exists before rendering and is synchronous, which makes it easy to test."
