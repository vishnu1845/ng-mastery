# Fix: Loading forever

The ramen is ready after half a second, but the page never says so. Fix it.

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<p>{{ status }}</p>`,
})
export class App {
  status = 'Cooking…';

  constructor() {
    setTimeout(() => {
      this.status = 'Ready!';
    }, 500);
  }
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<p>{{ status() }}</p>`,
})
export class App {
  status = signal('Cooking…');

  constructor() {
    setTimeout(() => {
      this.status.set('Ready!');
    }, 500);
  }
}
```

## Checks

- The page starts with "Cooking…" | see "Cooking…"
- It says "Ready!" after half a second | wait for "Ready!"

## Hint

Nothing tells Angular that a plain property changed in a timer. A signal does.

## Why

In a zoneless app Angular refreshes a page after its own events, and when a signal it reads changes. A timer that changes a plain property is neither, so the screen stays old.

# Predict: A plain property next to a signal

You click the button and wait a second. What does the page show?

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Plain: {{ plain }}, signal: {{ count() }}</p>
    <button (click)="later()">Later</button>
  `,
})
export class App {
  plain = 0;
  count = signal(0);

  later() {
    setTimeout(() => {
      this.plain = 1;
      this.count.set(1);
    }, 300);
  }
}
```

## Answers

- [ ] Plain: 0, signal: 1
- [x] Plain: 1, signal: 1
- [ ] Plain: 0, signal: 0

## Checks

- click "Later" | wait 500 | see "Plain: 1, signal: 1"

## Why

The signal makes Angular refresh the **whole component**, so the plain property comes along for free. The bug is only hidden: remove the signal and the plain value stays old. Keep every value the template reads in a signal.
