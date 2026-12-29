# Write: From @Input() to input()

This badge works, but it is written the old way. Replace `@Input()` with the `input()` function. The page must look the same.

## Code

```ts
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-badge',
  template: `<b>{{ label }}</b>`,
})
export class Badge {
  @Input() label = 'New';
}

@Component({
  selector: 'app-root',
  imports: [Badge],
  template: `
    <app-badge label="Sale" />
    <app-badge />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-badge',
  template: `<b>{{ label() }}</b>`,
})
export class Badge {
  readonly label = input('New');
}

@Component({
  selector: 'app-root',
  imports: [Badge],
  template: `
    <app-badge label="Sale" />
    <app-badge />
  `,
})
export class App {}
```

## Checks

- The badges show "Sale" and "New" | see "Sale" | see "New"
- The label is an `input()` | code has "input('New')" | code has no "@Input"

## Hint

`label = input('New')` gives a signal with a default value. A signal is read with brackets.

## Why

`input()` does the same job as `@Input()`, but the value is a signal. So `computed()` and `effect()` can follow it, and you need no `ngOnChanges`.
