# Fix: The button that is always disabled

`saving` is false, but nobody can click "Save". Fix the binding.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button disabled="{{ saving() }}" (click)="saving.set(true)">Save</button>
    <p>{{ saving() ? 'Saving…' : 'Ready' }}</p>
  `,
})
export class App {
  saving = signal(false);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button [disabled]="saving()" (click)="saving.set(true)">Save</button>
    <p>{{ saving() ? 'Saving…' : 'Ready' }}</p>
  `,
})
export class App {
  saving = signal(false);
}
```

## Checks

- "Save" can be clicked at the start | "Save" is enabled
- It is disabled while saving | click "Save" | see "Saving…" | "Save" is disabled

## Hint

`{{ }}` always makes a string. What is `Boolean('false')`?

## Why

`disabled="{{ false }}"` sets the property to the **string** `'false'`, and every non-empty string counts as true. `[disabled]="saving()"` passes the real boolean. The rule: `{{ }}` for text, `[ ]` for everything else.
