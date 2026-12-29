# Predict: A timer and a plain field

A second after the page opens, what does it show?

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<p>Plain {{ plain }}, signal {{ count() }}</p>
    <button>Do nothing</button>`,
})
export class App {
  plain = 0;
  count = signal(0);

  constructor() {
    setTimeout(() => (this.plain = 1), 200);
    setTimeout(() => this.count.set(0), 400);
  }
}
```

## Answers

- [x] Plain 0, signal 0
- [ ] Plain 1, signal 0
- [ ] Plain 1, signal 1

## Checks

- wait 900 | see "Plain 0, signal 0"

## Why

Nothing tells Angular about the plain field, so nobody looks. And `count.set(0)` sets the **same** value, so the signal stays silent as well. Without a reason to look again, the page stays as it is.
