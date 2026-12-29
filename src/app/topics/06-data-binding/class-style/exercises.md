# Fix: The progress bar that never grows

`percent` goes up, but the bar has no width. Fix the binding, and give the bar the class `is-full` at 100.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="bar" [style.width]="percent()">{{ percent() }}</div>
    <button (click)="percent.set(percent() + 50)">More</button>
  `,
  styles: `
    .bar {
      background: teal;
    }
    .is-full {
      background: green;
    }
  `,
})
export class App {
  percent = signal(0);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="bar" [style.width.%]="percent()" [class.is-full]="percent() === 100">
      {{ percent() }}
    </div>
    <button (click)="percent.set(percent() + 50)">More</button>
  `,
  styles: `
    .bar {
      background: teal;
    }
    .is-full {
      background: green;
    }
  `,
})
export class App {
  percent = signal(0);
}
```

## Checks

- The bar is half as wide at 50 | click "More" | 1 of ".bar[style*='width: 50%']"
- The class `is-full` comes only at 100 | click "More" | 0 of ".is-full" | click "More" | 1 of ".bar.is-full"

## Hint

`width: 50` means nothing in CSS: a length needs a unit. Angular takes the unit after a second dot: `[style.width.px]`.

## Why

The browser throws away a length without a unit, and says nothing. `[style.width.%]` adds it for you. A bound class like `[class.is-full]` is added to the static classes, it never replaces them.
