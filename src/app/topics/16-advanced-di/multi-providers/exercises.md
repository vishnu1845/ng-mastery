# Predict: Two providers for one token

What does the page show?

## Code

```ts
import { Component, inject, InjectionToken } from '@angular/core';

export const RULE = new InjectionToken<string[]>('RULE');

@Component({
  selector: 'app-root',
  providers: [
    { provide: RULE, useValue: 'no spam', multi: true },
    { provide: RULE, useValue: 'be kind', multi: true },
  ],
  template: `<p>{{ rules }}</p>`,
})
export class App {
  protected readonly rules = inject(RULE);
}
```

## Answers

- [ ] be kind
- [ ] no spam
- [x] no spam,be kind
- [ ] An error: the token is provided twice

## Checks

- "p" says "no spam,be kind"

## Why

With `multi: true` the values are collected into an array. Without it, the last provider would win and the page would show only "be kind". Class interceptors and validators are registered this way.
