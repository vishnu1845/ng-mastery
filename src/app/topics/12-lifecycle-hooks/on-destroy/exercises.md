# Fix: The clock that keeps ticking

"Close" removes the clock from the page, but the console goes on ticking. Clean up.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({ selector: 'app-clock', template: `<p>Tick tock</p>` })
export class Clock {
  private readonly timer = setInterval(() => console.log('tick'), 400);
}

@Component({
  selector: 'app-root',
  imports: [Clock],
  template: `
    @if (open()) {
      <app-clock />
    }
    <button (click)="close()">Close</button>
  `,
})
export class App {
  open = signal(true);

  close() {
    console.log('closed');
    this.open.set(false);
  }
}
```

## Solution

```ts
import { Component, OnDestroy, signal } from '@angular/core';

@Component({ selector: 'app-clock', template: `<p>Tick tock</p>` })
export class Clock implements OnDestroy {
  private readonly timer = setInterval(() => console.log('tick'), 400);

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}

@Component({
  selector: 'app-root',
  imports: [Clock],
  template: `
    @if (open()) {
      <app-clock />
    }
    <button (click)="close()">Close</button>
  `,
})
export class App {
  open = signal(true);

  close() {
    console.log('closed');
    this.open.set(false);
  }
}
```

## Checks

- The clock ticks while it is open | wait 900 | log has "tick"
- After "Close" nothing ticks | click "Close" | wait 900 | log "closed"

## Hint

Angular destroys the component, but it knows nothing about your timer. There is a hook for the last goodbye.

## Why

A timer belongs to the browser, not to the component. Without `clearInterval()` it runs forever, and it keeps the whole component in memory. `inject(DestroyRef).onDestroy(…)` does the same without a method.
