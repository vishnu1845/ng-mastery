## Definition

A well-built [[custom-form-control|custom control]] works with **every forms API** without changes: **`[formControl]`**, **`formControlName`** ([[reactive-form|reactive forms]]), **`[(ngModel)]`** ([[template-driven-form|template-driven forms]]) and **[[form-field|`[formField]`

]]** ([[signal-forms|Signal Forms]]). That holds for both kinds: a **[[control-value-accessor|`ControlValueAccessor`]]** [[component|component]] and an Angular 22 **model-based** component. The form decides how the value is stored; the control only shows and edits it.

## Example

```html
<!-- the same two components, four bindings -->
<app-star-rating [formControl]="rating" />
<app-star-rating formControlName="rating" />
<app-star-rating [(ngModel)]="rating" />
<app-star-rating [formField]="review.rating" />

<app-toggle-switch [formControl]="on" />
<app-toggle-switch formControlName="on" />
<app-toggle-switch [(ngModel)]="on" />
<app-toggle-switch [formField]="settings.on" />
```

## Key points

- **Measured in the demo** (start value shown, the form writes, the user clicks, the form disables):

  | Binding           | Star rating (CVA), starts at 2                    | Toggle switch (`checked = model()`), starts off    |
  | ----------------- | ------------------------------------------------- | -------------------------------------------------- |
  | `[formControl]`   | 2★ · write 4 → 4★ · click star 1 → 1 · disabled ✓ | off · write true → on · click → false · disabled ✓ |
  | `formControlName` | same                                              | same                                               |
  | `[(ngModel)]`     | same (writes arrive a microtask later)            | same                                               |
  | `[formField]`     | same (disabled through a `disabled()` rule)       | same                                               |

  All eight combinations passed every step.

- **Build controls once, use them everywhere:** a design system's inputs work in old template-driven screens, reactive forms and new Signal Forms code.
- **Disabling depends on the API:** `control.disable()` in reactive forms, `[disabled]` on [[ng-model|`ngModel`]], a `disabled()` rule in Signal Forms (topic 35). The control just receives `setDisabledState()` or its `disabled` input.
- **`ngModel` is a microtask late** (topic 32), so tests of template-driven bindings wait one more tick.
- **Test a control in all the forms your app uses:** the demo's table is a good pattern for a shared component's spec.

## Say it like this

**Q: How do you make a custom control work with every forms API?**

"If it implements ControlValueAccessor, or has a value model since Angular 22, the same component works with formControl, formControlName, ngModel and Signal Forms' formField without changes. Start values show, user changes reach the form, and disabling works. The only difference is that ngModel writes arrive slightly later."
