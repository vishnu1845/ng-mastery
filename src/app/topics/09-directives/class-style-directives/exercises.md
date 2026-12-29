# Write: From ngClass to [class]

Write the same thing without `NgClass`: no directive, no import.

## Code

```ts
import { NgClass } from '@angular/common';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [NgClass],
  template: `
    <p class="card" [ngClass]="{ hot: degrees() > 30, cold: degrees() < 10 }">
      {{ degrees() }} degrees
    </p>
    <button (click)="degrees.set(35)">Summer</button>
    <button (click)="degrees.set(2)">Winter</button>
  `,
})
export class App {
  degrees = signal(20);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p class="card" [class.hot]="degrees() > 30" [class.cold]="degrees() < 10">
      {{ degrees() }} degrees
    </p>
    <button (click)="degrees.set(35)">Summer</button>
    <button (click)="degrees.set(2)">Winter</button>
  `,
})
export class App {
  degrees = signal(20);
}
```

## Checks

- The classes change as before | 0 of ".hot, .cold" | click "Summer" | 1 of ".card.hot" | click "Winter" | 1 of ".card.cold" | 0 of ".hot"
- `NgClass` is gone | code has no "NgClass" | code has no "ngClass"

## Hint

One class, one binding: `[class.hot]="…"`. An object works too: `[class]="{ hot: … }"`.

## Why

Class bindings are built into templates, so they need no import and are easier to read. `NgClass` still works in old code; new code doesn't need it.
