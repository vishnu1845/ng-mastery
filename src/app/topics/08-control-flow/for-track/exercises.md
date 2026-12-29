# Fix: The note that jumps to another hero

Type a note next to Goku, then press "Remove first". The note now stands next to somebody else. Fix the `track`.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="removeFirst()">Remove first</button>
    @for (hero of heroes(); track $index) {
      <p>
        <label>{{ hero.name }} <input /></label>
      </p>
    }
  `,
})
export class App {
  heroes = signal([
    { id: 1, name: 'Naruto' },
    { id: 2, name: 'Goku' },
    { id: 3, name: 'Luffy' },
  ]);

  removeFirst() {
    this.heroes.update((heroes) => heroes.slice(1));
  }
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="removeFirst()">Remove first</button>
    @for (hero of heroes(); track hero.id) {
      <p>
        <label>{{ hero.name }} <input /></label>
      </p>
    }
  `,
})
export class App {
  heroes = signal([
    { id: 1, name: 'Naruto' },
    { id: 2, name: 'Goku' },
    { id: 3, name: 'Luffy' },
  ]);

  removeFirst() {
    this.heroes.update((heroes) => heroes.slice(1));
  }
}
```

## Checks

- The note stays with Goku | type "strongest" in "Goku" | click "Remove first" | "Goku" holds "strongest" | "Luffy" holds ""
- The right one is gone | click "Remove first" | don't see "Naruto" | 2 of "input"

## Hint

`track` tells Angular who is who. A place in the list is not who somebody is.

## Why

With `$index`, row 2 stays row 2: Angular keeps its `<input>` and only changes the name next to it. With `hero.id`, Angular knows that the first hero is gone and removes exactly that row.
