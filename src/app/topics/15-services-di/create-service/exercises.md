# Write: Move the logic out of the component

The component keeps the score by itself, so no other page can use it. Move `score` and `win()` into a service called `Game`, and inject it.

## Code

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Score: {{ score() }}</p>
    <button (click)="win()">Win</button>
  `,
})
export class App {
  score = signal(0);

  win() {
    this.score.update((score) => score + 10);
  }
}
```

## Solution

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Game {
  readonly score = signal(0);

  win() {
    this.score.update((score) => score + 10);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <p>Score: {{ game.score() }}</p>
    <button (click)="game.win()">Win</button>
  `,
})
export class App {
  protected readonly game = inject(Game);
}
```

## Checks

- The page works as before | see "Score: 0" | click "Win" 2 times | see "Score: 20"
- The logic is in a service | code has "@Service()" | code has "inject(Game)"

## Hint

A service is a class with `@Service()`. Cut the signal and the method out, paste them there, and ask for the service with `inject(Game)`.

## Why

Now the component only shows things. Every other page can inject `Game` and gets the same score, and the logic can be tested without a page.
