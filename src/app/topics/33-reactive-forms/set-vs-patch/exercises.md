# Fix: setValue wants everything

"Rename" crashes with NG01002: `setValue` needs a value for **every** control, and we have only the name. The city must stay.

## Code

```ts
import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <label>Name <input formControlName="name" /></label>
      <label>City <input formControlName="city" /></label>
    </form>
    <button (click)="rename()">Rename</button>
  `,
})
export class App {
  form = inject(NonNullableFormBuilder).group({ name: 'Ichigo', city: 'Karakura' });

  rename() {
    this.form.setValue({ name: 'Rukia' } as never);
  }
}
```

## Solution

```ts
import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <label>Name <input formControlName="name" /></label>
      <label>City <input formControlName="city" /></label>
    </form>
    <button (click)="rename()">Rename</button>
  `,
})
export class App {
  form = inject(NonNullableFormBuilder).group({ name: 'Ichigo', city: 'Karakura' });

  rename() {
    this.form.patchValue({ name: 'Rukia' });
  }
}
```

## Checks

- Only the name changes | click "Rename" | "Name" holds "Rukia" | "City" holds "Karakura" | no errors

## Hint

There is a sister method that changes only what you give it.

## Why

`setValue` is strict: a missing or unknown key is an error, which is good when you load a whole record. `patchValue` changes only some controls and ignores what it doesn't know, so it also hides typos.
