# Write: From the constructor to inject()

Write the same with the `inject()` function. No constructor is left.

## Code

```ts
import { Component, inject, Service } from '@angular/core';

@Service()
export class Village {
  readonly name = 'Konoha';
}

@Component({
  selector: 'app-root',
  template: `<p>Welcome to {{ village.name }}</p>`,
})
export class App {
  constructor(protected readonly village: Village) {}
}
```

## Solution

```ts
import { Component, inject, Service } from '@angular/core';

@Service()
export class Village {
  readonly name = 'Konoha';
}

@Component({
  selector: 'app-root',
  template: `<p>Welcome to {{ village.name }}</p>`,
})
export class App {
  protected readonly village = inject(Village);
}
```

## Checks

- The page looks the same | see "Welcome to Konoha"
- It uses `inject()` | code has "inject(Village)" | code has no "constructor"

## Hint

A field can have a value right away: `village = inject(…)`.

## Why

Both ask the same injector. `inject()` needs no parameter list, works in functions such as guards, and a subclass doesn't have to pass everything on to `super()`.
