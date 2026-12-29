# Write: Start the child from the parent

`Timer` has a method `start()`. Let the parent's button call it, only with a template reference. Nothing new in the class of `App`.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-timer',
  template: `<p>{{ running() ? 'Running' : 'Stopped' }}</p>`,
})
export class Timer {
  readonly running = signal(false);

  start() {
    this.running.set(true);
  }
}

@Component({
  selector: 'app-root',
  imports: [Timer],
  template: `
    <app-timer />
    <button>Start</button>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-timer',
  template: `<p>{{ running() ? 'Running' : 'Stopped' }}</p>`,
})
export class Timer {
  readonly running = signal(false);

  start() {
    this.running.set(true);
  }
}

@Component({
  selector: 'app-root',
  imports: [Timer],
  template: `
    <app-timer #timer />
    <button (click)="timer.start()">Start</button>
  `,
})
export class App {}
```

## Checks

- "Start" starts the timer | see "Stopped" | click "Start" | see "Running"

## Hint

`#timer` on a component gives you the component's instance, with all its public methods.

## Why

On an HTML tag, `#ref` is the element. On a component, it is the instance of the class. When you need the child in your TypeScript code, use `viewChild()` instead.
