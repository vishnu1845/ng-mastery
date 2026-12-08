## Definition

A **star rating** is the classic [[custom-form-control|custom form control]]: five buttons that edit one number. It implements [[control-value-accessor|`ControlValueAccessor`]], keeps its value in a **[[signal|signal]]**, calls **`onChange`** when a star is picked, **`onTouched`** when focus leaves the group, and disables its buttons in **`setDisabledState`**. It also behaves like a native control for keyboard and screen-reader users: a **radio group** with arrow keys.

## Example

```ts
@Component({
  selector: 'app-star-rating',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: StarRating, multi: true }],
  host: { role: 'radiogroup', '(focusout)': 'leave($event)' },
  template: `
    @for (star of stars; track star) {
      <button
        type="button"
        role="radio"
        [attr.aria-checked]="star === value()"
        [class.on]="star <= value()"
        [disabled]="disabled()"
        (click)="choose(star)"
        (keydown)="move($event)"
      >
        ★
      </button>
    }
  `,
})
export class StarRating implements ControlValueAccessor {
  protected readonly value = signal(0);
  protected readonly disabled = signal(false);
  private onChange: (value: number) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: number | null) {
    this.value.set(value ?? 0);
  }
  registerOnChange(fn: (value: number) => void) {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean) {
    this.disabled.set(disabled);
  }

  protected choose(star: number) {
    this.value.set(star);
    this.onChange(star);
  }
  protected leave(event: FocusEvent) {
    // touched only when focus leaves the whole group
    if (!this.host.nativeElement.contains(event.relatedTarget as Node)) this.onTouched();
  }
}
```

```html
<app-star-rating formControlName="rating" />
<!-- Validators.min(1): at least one star -->
<app-star-rating [(ngModel)]="stars" />
```

## Key points

- **Measured in the demo** (a [[reactive-form|reactive form]], `rating: [0, Validators.min(1)]`):

  | Step                                    | Result                                                                                |
  | --------------------------------------- | ------------------------------------------------------------------------------------- |
  | On load                                 | 0 stars; INVALID `{"min":{"min":1,"actual":0}}`                                       |
  | `setValue(4)`                           | 4 stars shown; VALID; **dirty false** (code, not the user)                            |
  | Click star 3                            | control 3; dirty true; touched false                                                  |
  | Focus star 1, press → twice, then leave | value 2, focus followed to star 2; **touched false while moving**, true after leaving |
  | `disable()`                             | every button disabled; `rating` left out of `form.value`                              |
  | Click star 5, then `reset()`            | 0 stars: the nonNullable start value written back                                     |
  | The `[(ngModel)]` copy: click star 4    | the signal went from 2 to 4                                                           |

- **The [[validator|validator]] stays in the form** (`Validators.min(1)`): the control only edits the value. To make a rule part of the control itself, see "Validation inside a custom control".
- **Touched on group blur:** `focusout` with a `relatedTarget` outside the host. Plain `(blur)` on each star would mark it touched while the user is still choosing.
- **Accessibility:** `role="radiogroup"` on the host, `role="radio"` and `aria-checked` on each star, one star in the tab order (roving `tabindex`), arrow keys to change.
- **Value in a signal:** `writeValue` and the clicks set the same signal, so the [[template|template]] stays reactive with [[onpush|OnPush]] and [[zoneless|zoneless]] [[change-detection|change detection]].

## Say it like this

"A star rating is the classic custom control: five buttons that edit one number. It implements ControlValueAccessor, keeps the value in a signal, calls onChange when a star is picked, onTouched when focus leaves the whole group, and disables the buttons in setDisabledState. In my demo setValue(4) showed four stars without making the form dirty, clicking a star did, and moving with the arrow keys didn't mark it touched until focus left the group. I make it a radio group with arrow keys for keyboard and screen-reader users."
