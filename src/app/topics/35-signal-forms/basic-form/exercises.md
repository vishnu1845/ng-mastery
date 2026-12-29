# Write: A form from a signal

`model` holds the data. Make a form from it with `form()`, and connect both inputs with `[formField]`.

## Code

```ts
import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label>Name <input /></label>
    <label>City <input /></label>
    <p>{{ model().name }} from {{ model().city }}</p>
  `,
})
export class App {
  readonly model = signal({ name: 'Naruto', city: 'Konoha' });
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <label>Name <input [formField]="profile.name" /></label>
    <label>City <input [formField]="profile.city" /></label>
    <p>{{ model().name }} from {{ model().city }}</p>
  `,
})
export class App {
  readonly model = signal({ name: 'Naruto', city: 'Konoha' });
  readonly profile = form(this.model);
}
```

## Checks

- The inputs start with the data | "Name" holds "Naruto" | "City" holds "Konoha"
- Typing changes the signal | type "Suna" in "City" | see "Naruto from Suna"

## Hint

`profile = form(this.model)`. Then `profile.name` is the field for `model().name`.

## Why

The form has no copy of the data: it reads and writes your signal. So there is no `value` to keep in step, no `setValue`, and the types come from the model.
