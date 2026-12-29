# Fix: The score that anybody can set

Give the page a **read-only** view of the score. `hit()` stays the only way to change it.

## Code

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Match {
  readonly score = signal(0);

  hit() {
    this.score.update((score) => score + 1);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <p>Score: {{ match.score() }}</p>
    <button (click)="match.hit()">Hit</button>
  `,
})
export class App {
  protected readonly match = inject(Match);
}
```

## Solution

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Match {
  private readonly points = signal(0);
  readonly score = this.points.asReadonly();

  hit() {
    this.points.update((score) => score + 1);
  }
}

@Component({
  selector: 'app-root',
  template: `
    <p>Score: {{ match.score() }}</p>
    <button (click)="match.hit()">Hit</button>
  `,
})
export class App {
  protected readonly match = inject(Match);
}
```

## Checks

- "Hit" still counts | click "Hit" 2 times | see "Score: 2"
- From outside, the score can only be read | code has "asReadonly()" | code has "private"

## Hint

A private signal for writing, and a public one made from it with `asReadonly()`.

## Why

`match.score.set(999)` no longer compiles. When something is wrong with the score, you only have to look into one class.
