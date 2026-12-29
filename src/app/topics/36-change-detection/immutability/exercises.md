# Fix: The child that keeps the old list

"Join" adds a name, but the child still shows two. Fix the parent, not the child.

## Code

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-team',
  template: `<p>{{ names().join(', ') }}</p>`,
})
export class Team {
  readonly names = input.required<string[]>();
}

@Component({
  selector: 'app-root',
  imports: [Team],
  template: `
    <app-team [names]="names" />
    <button (click)="join()">Join</button>
  `,
})
export class App {
  names = ['Naruto', 'Sakura'];

  join() {
    this.names.push('Sasuke');
  }
}
```

## Solution

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-team',
  template: `<p>{{ names().join(', ') }}</p>`,
})
export class Team {
  readonly names = input.required<string[]>();
}

@Component({
  selector: 'app-root',
  imports: [Team],
  template: `
    <app-team [names]="names" />
    <button (click)="join()">Join</button>
  `,
})
export class App {
  names = ['Naruto', 'Sakura'];

  join() {
    this.names = [...this.names, 'Sasuke'];
  }
}
```

## Checks

- The child shows the new name | click "Join" | see "Naruto, Sakura, Sasuke"

## Hint

The child gets a new value only when the **reference** is new.

## Why

Angular compares inputs with `===`. After `push()` it is still the same array, so the child is skipped. One quick comparison instead of looking into every list: that is what makes OnPush fast.
