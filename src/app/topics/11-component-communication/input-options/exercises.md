# Fix: "is not assignable to type 'boolean'"

`<app-panel open />` should work like `<button disabled />`. The compiler says no. Fix the **input**, not the template.

## Code

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-panel',
  template: `<p>{{ open() ? 'Open' : 'Closed' }}</p>`,
})
export class Panel {
  readonly open = input(false);
}

@Component({
  selector: 'app-root',
  imports: [Panel],
  template: `
    <app-panel open />
    <app-panel />
  `,
})
export class App {}
```

## Solution

```ts
import { booleanAttribute, Component, input } from '@angular/core';

@Component({
  selector: 'app-panel',
  template: `<p>{{ open() ? 'Open' : 'Closed' }}</p>`,
})
export class Panel {
  readonly open = input(false, { transform: booleanAttribute });
}

@Component({
  selector: 'app-root',
  imports: [Panel],
  template: `
    <app-panel open />
    <app-panel />
  `,
})
export class App {}
```

## Checks

- With the attribute the panel is open, without it closed | see "Open" | see "Closed"
- The value is changed by the input itself | code has "transform"

## Hint

An attribute without a value arrives as an empty **string**. An input can change its value on the way in: `input(false, { transform: … })`. Angular has a ready function for exactly this case.

## Why

`open` in a template means `open=""`, and `''` is not a boolean. `booleanAttribute` turns `''` into `true` and `'false'` into `false`, as people expect from HTML.
