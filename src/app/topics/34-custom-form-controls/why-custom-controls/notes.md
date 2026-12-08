## Definition

Forms don't read or write elements directly: each `formControlName`, `[formControl]` or [[ng-model|`ngModel`]] talks to its element through a **value accessor**. Angular ships accessors for every **native** element (text, number, range, checkbox, radio, select). For **your own [[component|component]]** (a star rating, a date picker, a color picker) you make one: implement **[[control-value-accessor|`ControlValueAccessor`]]**, or, since Angular 22, give the component a **`value` (or `checked`) model**. Then it works with every forms API like a normal input.

## Example

```ts
// ❌ only an input: <app-rating formControlName="rating" /> throws NG01203
export class Rating {
  readonly value = input(0);
}

// ✅ Angular 22: a value model is enough
export class Rating {
  readonly value = model(0);
}

// ✅ the classic way: ControlValueAccessor (next lesson)
@Component({
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: StarRating, multi: true }],
})
export class StarRating implements ControlValueAccessor { … }
```

## Key points

- **Measured in the demo** (`formControlName="rating"`, start value 3):

  | Component                                         | Result                                                                                                                     |
  | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
  | Only `value = input(0)`                           | development: **NG01203** "No value accessor for form control name: 'rating'"; production: a `TypeError` about `writeValue` |
  | Implements `ControlValueAccessor`                 | works: click star 5 → control 5                                                                                            |
  | `value = model(0)`, **no** `ControlValueAccessor` | works: start value 3 shown, click star 5 → control 5                                                                       |

- **Measured: what the built-in accessors hand to the control:**

  | Element                          | User action | Control value                       |
  | -------------------------------- | ----------- | ----------------------------------- |
  | `<input>`                        | type "42"   | `"42"` (a string)                   |
  | `<input type="number">`          | type "42"   | `42` (a number)                     |
  | `<input type="number">`          | clear it    | **`null`**                          |
  | `<input type="range">`           | move to 80  | `80` (a number)                     |
  | `<input type="checkbox">`        | tick        | `true`                              |
  | `<input type="radio" value="a">` | pick        | `"a"`                               |
  | `<select>` with `[ngValue]="2"`  | pick "two"  | `2` (a number, thanks to `ngValue`) |

- **Why build one:** a custom control is reusable in every form, validates like any control, and keeps the form value clean (`rating: 4`, not a click handler and a hidden input).
- **Which way in Angular 22:** a `value`/`checked` **model** is the simplest and also works with [[signal-forms|Signal Forms]]; **`ControlValueAccessor`** is what every Angular version and most libraries use, and what interviews ask about. Both are covered next.
- **Use `[ngValue]`**, not `[value]`, on `<option>` for non-string values: `[value]` always gives a string.

## Say it like this

"Forms never touch elements directly: every formControlName or ngModel talks through a value accessor. Angular ships accessors for native elements, and they even convert types: in my demo a number input gave 42 as a number, and clearing it gave null. For my own component I have to make it a form control. A component with just an input threw NG01203, no value accessor. Implementing ControlValueAccessor fixed it, and since Angular 22 a component with a value model works too, without any accessor."
