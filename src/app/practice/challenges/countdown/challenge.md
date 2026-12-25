## Task

Build a countdown for the seconds in the box:

- Show the time as `mm:ss`: 65 seconds is `01:05`
- "Start" counts down once a second, "Pause" stops it, and starting again goes on
- At `00:00` it stops and shows **Time is up!** It never goes below zero
- "Reset" goes back to the seconds in the box

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="seconds">Seconds</label>
    <input id="seconds" type="number" value="65" />
    <h1 class="time">00:00</h1>
    <button>Start</button>
    <button>Pause</button>
    <button>Reset</button>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, computed, DestroyRef, inject, linkedSignal, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="seconds">Seconds</label>
    <input
      id="seconds"
      type="number"
      [value]="seconds()"
      (input)="pause(); seconds.set(+$event.target.value)"
    />
    <h1 class="time">{{ time() }}</h1>
    @if (left() === 0) {
      <p>Time is up!</p>
    }
    <button (click)="start()">Start</button>
    <button (click)="pause()">Pause</button>
    <button (click)="reset()">Reset</button>
  `,
})
export class App {
  readonly seconds = signal(65);
  /** Follows the box, and counts down in between. */
  readonly left = linkedSignal(() => this.seconds());
  readonly time = computed(() => {
    const two = (value: number) => String(value).padStart(2, '0');
    return `${two(Math.floor(this.left() / 60))}:${two(this.left() % 60)}`;
  });

  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.pause());
  }

  start(): void {
    this.pause();
    const endsAt = Date.now() + this.left() * 1000;
    this.timer = setInterval(() => {
      this.left.set(Math.max(0, Math.round((endsAt - Date.now()) / 1000)));
      if (this.left() === 0) this.pause();
    }, 200);
  }

  pause(): void {
    clearInterval(this.timer);
  }

  reset(): void {
    this.pause();
    this.left.set(this.seconds());
  }
}
```

## Hints

1. `String(value).padStart(2, '0')` makes `5` into `05`. Minutes are `Math.floor(left / 60)`, seconds are `left % 60`.
2. Clear the old timer at the beginning of `start()`, or two clicks count twice as fast.
3. `linkedSignal(() => this.seconds())` fits the time left: it follows the box, and the timer can still set it.

## Why it works

Behind this task are three questions: what happens on a double click on "Start", what happens when the component goes away, and does it drift? Clearing before starting, cleaning up in `onDestroy` and calculating from the end time answer all three.
