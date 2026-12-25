## Task

Make the counter work. The template is ready, but it only shows fixed text.

Keep the number in a **signal**, and work out the doubled value with **computed()**, so you never update two things by hand.

## Starter

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Count: 0</h1>
    <p>Double: 0</p>

    <button>Remove one</button>
    <button>Add one</button>
    <button>Reset</button>
  `,
})
export class App {
  // your signals and methods go here
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Count: {{ count() }}</h1>
    <p>Double: {{ double() }}</p>

    <button [disabled]="count() === 0" (click)="remove()">Remove one</button>
    <button (click)="add()">Add one</button>
    <button (click)="count.set(0)">Reset</button>
  `,
})
export class App {
  protected readonly count = signal(0);
  protected readonly double = computed(() => this.count() * 2);

  protected add(): void {
    this.count.update((value) => value + 1);
  }

  protected remove(): void {
    this.count.update((value) => Math.max(0, value - 1));
  }
}
```

## Hints

1. Create the state with `count = signal(0)` and read it in the template with brackets: `{{ count() }}`.
2. `double = computed(() => this.count() * 2)` follows the count by itself.
3. When the new value depends on the old one, use `update()`: `this.count.update((value) => value + 1)`.

## Why it works

Reading `count()` in the template tells Angular that this view depends on the signal, so only this view updates when it changes. `computed()` keeps its result until `count` changes, which means the doubled value can never be out of step.
