# Fix: An old habit in a zoneless app

This code comes from a Zone.js app, where every `setTimeout` refreshed the page. Now the app is zoneless and the score stays 0. Make it work without Zone.js.

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Score: {{ score }}</p>
    <button (click)="shoot()">Shoot</button>
  `,
})
export class App {
  score = 0;

  shoot() {
    setTimeout(() => {
      this.score = this.score + 2;
    }, 100);
  }
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Score: {{ score() }}</p>
    <button (click)="shoot()">Shoot</button>
  `,
})
export class App {
  score = signal(0);

  shoot() {
    setTimeout(() => {
      this.score.update((score) => score + 2);
    }, 100);
  }
}
```

## Checks

- The score follows after the timer | see "Score: 0" | click "Shoot" | wait for "Score: 2"

## Hint

Who tells Angular that the score changed? Without Zone.js, the value has to do it itself.

## Why

Zone.js patched every timer and request, so Angular checked the page after each of them, needed or not. Zoneless Angular listens to signals instead. `markForCheck()` would work too, but you would have to remember it every time.
