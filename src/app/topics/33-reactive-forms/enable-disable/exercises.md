# Fix: The value that disappears

The email is disabled, and the server never gets it. Send **all** values, the disabled one too.

## Code

```ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `<button (click)="save()">Save</button>`,
})
export class App {
  form = new FormGroup({
    name: new FormControl('Asta'),
    email: new FormControl({ value: 'asta@clover.jp', disabled: true }),
  });

  save() {
    console.log(this.form.value);
  }
}
```

## Solution

```ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `<button (click)="save()">Save</button>`,
})
export class App {
  form = new FormGroup({
    name: new FormControl('Asta'),
    email: new FormControl({ value: 'asta@clover.jp', disabled: true }),
  });

  save() {
    console.log(this.form.getRawValue());
  }
}
```

## Checks

- Both values are sent | click "Save" | log '{"name":"Asta","email":"asta@clover.jp"}'

## Hint

`form.value` leaves out what is disabled. There is a method for the "raw" value.

## Why

Browsers don't send disabled inputs either, and `form.value` follows that rule. `getRawValue()` returns every control. When a field should be sent but not edited, a read-only input is often the better choice.
