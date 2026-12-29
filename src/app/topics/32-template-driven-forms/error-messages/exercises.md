# Fix: Shouting before the reader typed

The page opens and already says "Your name is missing". Show the message only after the reader **left** the empty field.

## Code

```ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <label>Name <input name="name" [(ngModel)]="name" #field="ngModel" required /></label>
    @if (field.invalid) {
      <p>Your name is missing</p>
    }
  `,
})
export class App {
  name = signal('');
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <label>Name <input name="name" [(ngModel)]="name" #field="ngModel" required /></label>
    @if (field.invalid && field.touched) {
      <p>Your name is missing</p>
    }
  `,
})
export class App {
  name = signal('');
}
```

## Checks

- No message when the page opens | don't see "missing"
- The message comes after leaving the empty field | leave "Name" | see "Your name is missing"
- It goes away with a name | leave "Name" | type "Erza" in "Name" | don't see "missing"

## Hint

A control remembers whether the reader was in it and left: `touched`.

## Why

A field can be invalid from the start, but nobody did anything wrong yet. `touched` turns true when the reader leaves the field, so the message comes at the right moment. On submit, mark everything as touched.
