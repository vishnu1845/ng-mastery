# Predict: Two counters, one service?

You click the first "+" twice. What do the two counters show?

## Code

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Counter {
  readonly count = signal(0);
}

@Component({
  selector: 'app-box',
  providers: [Counter],
  template: `<button (click)="counter.count.set(counter.count() + 1)">+</button>
    <b>{{ counter.count() }}</b>`,
})
export class Box {
  protected readonly counter = inject(Counter);
}

@Component({
  selector: 'app-root',
  imports: [Box],
  template: `
    <app-box />
    <app-box />
  `,
})
export class App {}
```

## Answers

- [ ] 2 and 2
- [x] 2 and 0
- [ ] 1 and 1

## Checks

- click "+" 2 times | "app-box:first-of-type b" says "2" | "app-box:last-of-type b" says "0"

## Why

`providers: [Counter]` on a component gives **every** `<app-box>` its own instance. Without that line, both boxes would share the one from the app, and show 2 and 2.
