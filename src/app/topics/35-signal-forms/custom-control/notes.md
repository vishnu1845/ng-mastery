## Definition

A [[custom-form-control|custom control]] for [[signal-forms|Signal Forms]] implements **[[form-value-control|`FormValueControl<T>`]]**: a **`value = model<T>()`** is the only required member. When you bind it with **[[form-field|`[formField]`

]]**, the [[directive|directive]] also fills **optional inputs** the [[component|component]] declares, like **`errors`**, **`disabled`**, **`required`**, **[[touched|`touched`]]**, **`invalid`**, `min`/`max` and `minLength`/`maxLength`, and listens to a **`touch`** output. So the control can show its own state, while the rules stay in the form's schema. (`FormCheckboxControl` is the same with `checked`, topic 34.)

## Example

```ts
@Component({ selector: 'app-tags-input', template: `…chips, an input, its own errors…` })
export class TagsInput implements FormValueControl<string[]> {
  readonly value = model<string[]>([]); // required
  readonly errors = input<readonly ValidationError[]>([]); // optional: filled by [formField]
  readonly disabled = input(false);
  readonly required = input(false);
  readonly touched = input(false);
  readonly touch = output<void>(); // emit on blur

  add(tag: string) {
    this.value.update((tags) => [...tags, tag]);
  }
}
```

```ts
post = form(this.model, (path) => {
  required(path.tags);
  minLength(path.tags, 1, { message: 'Add at least one tag.' });
  maxLength(path.tags, 3, { message: 'Use at most three tags.' });
  disabled(path.tags, () => this.locked());
});
// <app-tags-input [formField]="post.tags" />
```

## Key points

- **Measured in the demo** (tags start as `['angular']`):

  | Step                              | What the control's inputs held                                                                     |
  | --------------------------------- | -------------------------------------------------------------------------------------------------- |
  | On load                           | value `["angular"]`; errors `[]`; required **true** (from the rule); disabled false; touched false |
  | Type "signals", Enter             | the model's tags `["angular","signals"]`; the field dirty                                          |
  | Remove the only tag, then leave   | errors `[minLength]`; touched true (from `touch`); message "Add at least one tag."                 |
  | Four tags                         | errors `[maxLength]`                                                                               |
  | Lock the tags (`disabled()` rule) | disabled true; the control disabled its own text box                                               |

- **Declare only what you use:** the directive checks which inputs exist and fills those.
- **The rules stay in the form:** the same control is required in one form and optional in another.
- **`required` doesn't catch an empty array**, as measured in "Built-in validation rules": pair it with `minLength(path, 1)`, and the control still gets `required` for its `aria-required`.
- **The same component works with [[reactive-form|reactive forms]] and [[ng-model|`ngModel`]]** too (topic 34): they fill the same inputs.

## Say it like this

"For Signal Forms, a custom control implements FormValueControl: a value model is the only required part. When I bind it with formField, the directive also fills optional inputs I declare, like errors, disabled, required and touched, and listens to a touch output. So the control shows its own state while the rules stay in the form. In my demo the tags control got required true from the rule, a minLength error after I removed the last tag and left it, and disabled true when a disabled rule locked it."
