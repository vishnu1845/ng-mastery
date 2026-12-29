# Fix: Three effects too many

This works, but `effect()` is the wrong tool: it copies one signal into another. Write it with `computed()`.

## Code

```ts
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="first.set('Gon')">Rename</button>
    <p>{{ full() }}</p>
  `,
})
export class App {
  first = signal('Killua');
  last = signal('Freecss');
  full = signal('');

  constructor() {
    effect(() => this.full.set(`${this.first()} ${this.last()}`));
  }
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="first.set('Gon')">Rename</button>
    <p>{{ full() }}</p>
  `,
})
export class App {
  first = signal('Killua');
  last = signal('Freecss');
  full = computed(() => `${this.first()} ${this.last()}`);
}
```

## Checks

- The name follows | see "Killua Freecss" | click "Rename" | see "Gon Freecss"
- No effect is left | code has "computed(" | code has no "effect("

## Hint

`full` is worked out from the other two. A value that follows from others is a `computed()`.

## Why

An effect runs later, so for a moment `full` is empty or old, and the page renders twice. `computed()` is right at every moment. Three questions: a value? `computed`. A value I may change? `linkedSignal`. An action outside? `effect`.
