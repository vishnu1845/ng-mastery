# Write: A numbered list that can be empty

Show every task as `1. Train`, `2. Eat`, and so on. When the list is empty, show `All done!`. No extra variable in the class.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @for (task of tasks(); track task) {
      <p>{{ task }}</p>
    }
    <button (click)="tasks.set([])">Finish all</button>
  `,
})
export class App {
  tasks = signal(['Train', 'Eat', 'Sleep']);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @for (task of tasks(); track task) {
      <p>{{ $index + 1 }}. {{ task }}</p>
    } @empty {
      <p>All done!</p>
    }
    <button (click)="tasks.set([])">Finish all</button>
  `,
})
export class App {
  tasks = signal(['Train', 'Eat', 'Sleep']);
}
```

## Checks

- The tasks have numbers, starting at 1 | see "1. Train" | see "3. Sleep"
- An empty list says "All done!" | don't see "All done!" | click "Finish all" | see "All done!" | don't see "Train"

## Hint

Inside `@for` you can use `$index`, which starts at 0. The block for an empty list comes right after the closing `}` of `@for`.

## Why

`@for` gives you `$index`, `$first`, `$last`, `$even`, `$odd` and `$count` without any code in the class. `@empty` replaces the extra `@if (tasks().length === 0)`.
