# Write: As many phones as you like

"Add" should add one more empty phone field. The array starts with one.

## Code

```ts
import { Component } from '@angular/core';
import { FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    @for (phone of phones.controls; track phone) {
      <label>Phone {{ $index + 1 }} <input [formControl]="phone" /></label>
    }
    <button (click)="add()">Add</button>
    <p>{{ phones.length }} in the form</p>
  `,
})
export class App {
  phones = new FormArray([new FormControl('')]);

  add() {}
}
```

## Solution

```ts
import { Component } from '@angular/core';
import { FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    @for (phone of phones.controls; track phone) {
      <label>Phone {{ $index + 1 }} <input [formControl]="phone" /></label>
    }
    <button (click)="add()">Add</button>
    <p>{{ phones.length }} in the form</p>
  `,
})
export class App {
  phones = new FormArray([new FormControl('')]);

  add() {
    this.phones.push(new FormControl(''));
  }
}
```

## Checks

- "Add" adds a field | see "1 in the form" | click "Add" 2 times | 3 of "input" | see "3 in the form"
- The old text stays | type "123" in "Phone 1" | click "Add" | "Phone 1" holds "123"

## Hint

A `FormArray` has `push()`, `removeAt()` and `clear()`, almost like an array.

## Why

A `FormGroup` has fixed names, a `FormArray` has as many controls as you push. `track phone` tracks the control itself, so removing one in the middle doesn't mix up the inputs.
