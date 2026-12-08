## Definition

A **`FormArray`** is a list of controls whose **length changes at runtime**: phone numbers, order lines, skills. Its value is an array; you change it with **`push()`**, **`insert()`**, **`removeAt()`**, **`clear()`** and read items with **`at(i)`**. In the [[template|template]], **`formArrayName`** connects the array and each item binds with **`[formControlName]="i"`** (or `[formGroupName]="i"` for an array of groups). The array can have its own [[validator|validators]], like "at least one".

## Example

```ts
readonly form = this.fb.group({
  name: ['Naruto', Validators.required],
  phones: this.fb.array([this.phone('98220 11111')], oneToThree), // a validator on the array
});

get phones() { return this.form.controls.phones; }
add() { this.phones.push(this.phone()); }
remove(i: number) { this.phones.removeAt(i); }
private phone(value = '') { return this.fb.control(value, Validators.required); }
```

```html
<fieldset formArrayName="phones">
  @for (phone of phones.controls; track phone; let i = $index) {
  <input [formControlName]="i" />
  <button type="button" (click)="remove(i)">Remove</button>
  }
</fieldset>
```

## Key points

- **Measured in the demo** (a `FormArray` of `['a', 'b', 'c']`):

  | Code                                         | Result                                                                         |
  | -------------------------------------------- | ------------------------------------------------------------------------------ |
  | `push('d')`, `insert(0, 'z')`, `removeAt(2)` | `["z","a","c","d"]`, length 4                                                  |
  | `patchValue(['x','y','z','w','v'])`          | `["x","y","z"]`: **extra values dropped**                                      |
  | `patchValue(['x'])`                          | `["x","b","c"]`                                                                |
  | `setValue(['x'])`                            | **throws NG01002**: "Must supply a value for form control at index: 1"         |
  | `reset()`                                    | `["a","b","c"]`, length **3**: reset keeps every control                       |
  | `clear()`, then `push()` for `['p', 'q']`    | `["p","q"]`: the way to load a list from the server                            |
  | Phones form: 4 phones                        | 4 inputs; array errors `{"tooMany":"At most three phones."}`; form invalid     |
  | Remove phone 1 while phone 2 has text        | the **same input element** stays, now `ph-phone-0`, value kept (`track phone`) |

- **Patching never adds controls.** To show a server list of another length, `clear()` the array and `push()` one control per item (or use `setControl('phones', newArray)`).
- **`reset()` doesn't shrink the array:** it resets the existing items.
- **Track the control, not the index:** `track phone` keeps each item's [[dom|DOM]] element (and focus) when an earlier item is removed; `track $index` would reuse elements by position.
- **Validate the array itself** for count rules; its error lives on `phones.errors`.
- **Keys from data instead of positions?** Use a [[form-record|`FormRecord`]] (lesson "Typed forms & FormRecord").

## Say it like this

"A FormArray is a list of controls whose length changes at runtime, like phone numbers. I use push, removeAt and clear, and in the template each input binds formControlName to its index. In my demo patchValue with five values on a three-item array dropped the extra two, setValue with one value threw NG01002, and reset kept all three controls. So to load a server list I clear the array and push a control per item. I track by the control itself, so removing an item keeps the other inputs."
