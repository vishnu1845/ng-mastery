# Write: From *ngIf and *ngFor to blocks

Old code from a real project. Write it with `@if` and `@for`, and remove the imports you no longer need. The page must look the same.

## Code

```ts
import { NgFor, NgIf } from '@angular/common';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [NgIf, NgFor],
  template: `
    <button (click)="open.set(!open())">Toggle</button>
    <ul *ngIf="open()">
      <li *ngFor="let ninja of ninjas">{{ ninja }}</li>
    </ul>
  `,
})
export class App {
  open = signal(true);
  ninjas = ['Kakashi', 'Itachi', 'Sasuke'];
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="open.set(!open())">Toggle</button>
    @if (open()) {
      <ul>
        @for (ninja of ninjas; track ninja) {
          <li>{{ ninja }}</li>
        }
      </ul>
    }
  `,
})
export class App {
  open = signal(true);
  ninjas = ['Kakashi', 'Itachi', 'Sasuke'];
}
```

## Checks

- The list opens and closes as before | 3 of "li" | click "Toggle" | 0 of "ul"
- No old directives are left | code has no "*ng" | code has no "NgIf" | code has no "NgFor"

## Hint

The block goes around the element, instead of on it. And `@for` insists on a `track`: the names are unique, so `track ninja` is fine.

## Why

The blocks are part of Angular's template language, so there is nothing to import. `@for` also asks for a `track`, which `*ngFor` let you forget. `ng generate @angular/core:control-flow` makes this change for a whole project.
