# Fix: "Can't bind to 'ngModel'"

The template is right, and the compiler still stops. Two words are missing.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label>City <input [(ngModel)]="city" /></label>
    <p>You live in {{ city() }}</p>
    <button (click)="city.set('Tokyo')">Move to Tokyo</button>
  `,
})
export class App {
  city = signal('Pune');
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
    <label>City <input [(ngModel)]="city" /></label>
    <p>You live in {{ city() }}</p>
    <button (click)="city.set('Tokyo')">Move to Tokyo</button>
  `,
})
export class App {
  city = signal('Pune');
}
```

## Checks

- Typing changes the page | type "Mumbai" in "City" | see "You live in Mumbai"
- The button changes the input | click "Move to Tokyo" | "City" holds "Tokyo"

## Hint

`ngModel` is a directive, not a part of HTML. Which module does it live in?

## Why

`[(ngModel)]` comes from `FormsModule`, and a template can only use what its component imports. The two checks are the two ways of two-way binding: view to signal, and signal to view.
