# Write: Two rules and their messages

The name is required (`What is your name?`), and the age must be at least 13 (`You are too young`). Disable "Join" while the form is invalid.

## Code

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label>Name <input [formField]="join.name" /></label>
    <label>Age <input type="number" [formField]="join.age" /></label>
    @for (error of join().errorSummary(); track $index) {
      <p>{{ error.message }}</p>
    }
    <button>Join</button>
  `,
})
export class App {
  readonly model = signal({ name: '', age: 10 });
  readonly join = form(this.model, (path) => {
    // your rules here
  });
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label>Name <input [formField]="join.name" /></label>
    <label>Age <input type="number" [formField]="join.age" /></label>
    @for (error of join().errorSummary(); track $index) {
      <p>{{ error.message }}</p>
    }
    <button [disabled]="join().invalid()">Join</button>
  `,
})
export class App {
  readonly model = signal({ name: '', age: 10 });
  readonly join = form(this.model, (path) => {
    required(path.name, { message: 'What is your name?' });
    min(path.age, 13, { message: 'You are too young' });
  });
}
```

## Checks

- Both messages are there at the start | see "What is your name?" | see "You are too young" | "Join" is disabled
- A good form can be sent | type "Gon" in "Name" | type "14" in "Age" | "Join" is enabled | 0 of "p"

## Hint

`required(path.name, { message: '…' })`. The whole form is `join()`, and it knows whether it is `invalid()`.

## Why

The rules stand next to each other in one function, and `path` is typed: a typo in `path.nmae` doesn't compile. `errorSummary()` collects the errors of all fields.
