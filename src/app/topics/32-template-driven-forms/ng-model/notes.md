## Definition

Importing **`FormsModule`** adds two [[directive|directives]]. **`NgForm`** attaches itself to **every `<form>`** automatically and holds a [[form-group|`FormGroup`]]. **`ngModel`** creates a `FormControl` for one input and, inside a form, **registers it under the input's `name`**. With `[(ngModel)]="name"` the control and your property (or [[signal|signal]]) stay in sync both ways; with plain `ngModel` the value lives only in the form.

## Example

```ts
@Component({
  imports: [FormsModule],
  template: `
    <form #f="ngForm" (ngSubmit)="save(f.value)">
      <input name="name" [(ngModel)]="name" />
      <!-- two-way, with a signal -->
      <input name="city" ngModel />
      <!-- value only in f.value -->
      <input type="checkbox" [(ngModel)]="news" [ngModelOptions]="{ standalone: true }" />
      <!-- not part of the form -->
    </form>
  `,
})
export class ProfileForm {
  readonly name = signal('Naruto');
  readonly news = signal(false);
}
```

## Key points

- **Measured in the demo** (fresh [[component|components]], production build):

  | What                                   | Result                                                                                                    |
  | -------------------------------------- | --------------------------------------------------------------------------------------------------------- |
  | `f.value` right after the first render | **`{}`**                                                                                                  |
  | `f.value` one microtask later          | `{"name":"Naruto","city":""}` (the standalone checkbox is not in it)                                      |
  | Type "Goku" in Name                    | `name()` is "Goku"                                                                                        |
  | `name.set('Mikasa')` from code         | the input still shows "Naruto" right after change detection, "Mikasa" a microtask later                   |
  | `ngModel` inside a form, **no `name`** | development: **throws NG01352**; production: no error, the control is saved under the key `""`: `{"":""}` |
  | Two inputs with `name="city"`          | **one shared `FormControl`**; typing in the first left the second showing ""                              |
  | `ngModel` outside any form, no `name`  | works: a standalone control                                                                               |

- **Everything is a microtask late:** registering controls and writing model values to inputs both wait for a `Promise.then()`. That's why [[template-driven-form|template-driven forms]] are awkward to read during init.
- **`name` is required inside a form** because it is the control's key in `f.value`. Unique names matter too: duplicates silently share one control.
- **`#f="ngForm"`** exports the form directive to the [[template|template]]: `f.value`, `f.valid`, `f.submitted`, `f.resetForm()`. In the class, use `viewChild.required(NgForm)`.
- **`(ngSubmit)`, not `(submit)`:** `ngSubmit` fires after Angular marks the form submitted; the page never reloads.
- **Opt out:** `<form ngNoForm>` keeps a plain HTML form; `[ngModelOptions]="{ standalone: true }"` keeps one control out of the form.

## Say it like this

"FormsModule gives me NgForm, which attaches to every form tag, and ngModel, which creates a FormControl for an input and registers it under the input's name. Two-way ngModel works with signals. Registration happens a microtask late, so in my demo f.value was empty right after the first render. Inside a form, name is required: development throws NG01352, while production silently stores the control under an empty key. Two inputs with the same name shared one control. For a control that shouldn't be in the form, I use standalone: true."
