## Task

`price$` is a stream of prices. Show the current price in the template **without subscribing by hand** and without the `async` pipe. Before the first price arrives, show "Loading". Also show whether the last step went up or down: "Up" or "Down" (nothing for the first price).

## Starter

```ts
import { Component } from '@angular/core';
import { concatMap, delay, from, of } from 'rxjs';

/** 100, then 120, then 90: one every 150 ms. */
const price$ = from([100, 120, 90]).pipe(concatMap((price) => of(price).pipe(delay(150))));

@Component({
  selector: 'app-root',
  template: `
    <h1>Ramen index</h1>
    <p>Loading</p>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { concatMap, delay, from, of, scan } from 'rxjs';

/** 100, then 120, then 90: one every 150 ms. */
const price$ = from([100, 120, 90]).pipe(concatMap((price) => of(price).pipe(delay(150))));

@Component({
  selector: 'app-root',
  template: `
    <h1>Ramen index</h1>
    @if (step(); as step) {
      <p>{{ step.now }} {{ direction() }}</p>
    } @else {
      <p>Loading</p>
    }
  `,
})
export class App {
  readonly step = toSignal(
    price$.pipe(scan((last, now) => ({ now, before: last.now }), { now: 0, before: 0 })),
  );
  readonly direction = computed(() => {
    const step = this.step();
    return !step?.before ? '' : step.now > step.before ? 'Up' : 'Down';
  });
}
```

## Hints

1. `toSignal(price$)` from `@angular/core/rxjs-interop` subscribes for you, and unsubscribes when the component goes away.
2. Until the first value arrives the signal is `undefined`, so `@if (step(); as step) { … } @else { Loading }` fits.
3. For up or down you need the price before. `scan()` in the stream can keep both: `scan((last, now) => ({ now, before: last.now }), { now: 0, before: 0 })`.

## Why it works

A stream has no "current value"; a signal always has one. `toSignal()` is the bridge: it keeps the latest value, starts with `undefined` (or your `initialValue`), and cleans up by itself. Keep RxJS for time and streams, and signals for what the template shows.
