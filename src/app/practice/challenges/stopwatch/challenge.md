## Task

Build a stopwatch that shows seconds with one decimal: `0.0`, `1.2`.

- "Start" runs it and becomes "Pause"; starting again **goes on** from the same time
- "Lap" adds the current time to a list, only while it runs
- "Reset" stops it, goes back to `0.0` and empties the laps

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1 class="time">0.0</h1>
    <button>Start</button>
    <button>Lap</button>
    <button>Reset</button>
    <ol></ol>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1 class="time">{{ time() }}</h1>
    <button (click)="running() ? pause() : start()">{{ running() ? 'Pause' : 'Start' }}</button>
    <button [disabled]="!running()" (click)="laps.set([...laps(), time()])">Lap</button>
    <button (click)="reset()">Reset</button>
    <ol>
      @for (lap of laps(); track $index) {
        <li>{{ lap }}</li>
      }
    </ol>
  `,
})
export class App {
  private readonly elapsed = signal(0);
  private timer: ReturnType<typeof setInterval> | undefined;

  readonly running = signal(false);
  readonly laps = signal<string[]>([]);
  readonly time = computed(() => (this.elapsed() / 1000).toFixed(1));

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  start(): void {
    this.running.set(true);
    const startedAt = Date.now() - this.elapsed();
    this.timer = setInterval(() => this.elapsed.set(Date.now() - startedAt), 50);
  }

  pause(): void {
    clearInterval(this.timer);
    this.running.set(false);
  }

  reset(): void {
    this.pause();
    this.elapsed.set(0);
    this.laps.set([]);
  }
}
```

## Hints

1. Don't count ticks: `setInterval()` is never exact. Remember the start (`Date.now() - elapsed`) and work out the difference on every tick.
2. "Start" and "Pause" are one button: `running() ? pause() : start()`. That also makes two timers impossible.
3. Use `clearInterval()` in pause, in reset, and when the component is destroyed.

## Why it works

`setInterval(…, 100)` drifts, and in a background tab the browser slows it down, so adding 0.1 per tick gives a wrong time. The clock is the truth; the timer only says when to look at it. This is the difference between a stopwatch that works in the demo and one that works.
