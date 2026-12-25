## Task

Hide the clock and look at the console: it keeps ticking. Show it again, and now **two** timers run. Every visit leaves one more behind.

Find out why, and stop the timer when the clock is removed.

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: `<p>{{ seconds() }} ticks</p>`,
})
export class Clock {
  readonly seconds = signal(0);

  constructor() {
    setInterval(() => {
      this.seconds.update((value) => value + 1);
      console.log('tick');
    }, 100);
  }
}

@Component({
  selector: 'app-root',
  imports: [Clock],
  template: `
    <button (click)="open.set(!open())">{{ open() ? 'Hide' : 'Show' }}</button>
    @if (open()) {
      <app-clock />
    }
  `,
})
export class App {
  readonly open = signal(true);
}
```

## Solution

```ts
import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: `<p>{{ seconds() }} ticks</p>`,
})
export class Clock {
  readonly seconds = signal(0);

  constructor() {
    const timer = setInterval(() => {
      this.seconds.update((value) => value + 1);
      console.log('tick');
    }, 100);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}

@Component({
  selector: 'app-root',
  imports: [Clock],
  template: `
    <button (click)="open.set(!open())">{{ open() ? 'Hide' : 'Show' }}</button>
    @if (open()) {
      <app-clock />
    }
  `,
})
export class App {
  readonly open = signal(true);
}
```

## Hints

1. `setInterval()` belongs to the browser, not to Angular. Removing the component doesn't stop it.
2. Keep what `setInterval()` returns: you need it for `clearInterval()`.
3. `inject(DestroyRef).onDestroy(() => clearInterval(timer))` runs when the component is destroyed. `ngOnDestroy()` works too.

## Why it works

Angular destroys the component, but the browser still holds the interval, and the interval's function holds the component, so neither can be freed. Whatever you start by hand (timers, listeners, sockets, subscriptions), you stop in `onDestroy`.
