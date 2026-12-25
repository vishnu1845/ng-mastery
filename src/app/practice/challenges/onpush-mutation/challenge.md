## Task

"Level up" changes the ninja (see the console), but the card stays on level 1. Since Angular 22 every component is **OnPush** by default, and the parent changes the object in place.

Fix the **parent**. Don't switch the change detection of the card.

## Starter

```ts
import { Component, input } from '@angular/core';

interface Ninja {
  name: string;
  level: number;
}

@Component({
  selector: 'app-card',
  template: `<p class="card">{{ ninja().name }}, level {{ ninja().level }}</p>`,
})
export class Card {
  readonly ninja = input.required<Ninja>();
}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `
    <app-card [ninja]="ninja" />
    <button (click)="levelUp()">Level up</button>
  `,
})
export class App {
  ninja: Ninja = { name: 'Boruto', level: 1 };

  levelUp(): void {
    this.ninja.level++;
    console.log(this.ninja.level);
  }
}
```

## Solution

```ts
import { Component, input, signal } from '@angular/core';

interface Ninja {
  name: string;
  level: number;
}

@Component({
  selector: 'app-card',
  template: `<p class="card">{{ ninja().name }}, level {{ ninja().level }}</p>`,
})
export class Card {
  readonly ninja = input.required<Ninja>();
}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: `
    <app-card [ninja]="ninja()" />
    <button (click)="levelUp()">Level up</button>
  `,
})
export class App {
  readonly ninja = signal<Ninja>({ name: 'Boruto', level: 1 });

  levelUp(): void {
    this.ninja.update((ninja) => ({ ...ninja, level: ninja.level + 1 }));
  }
}
```

## Hints

1. An OnPush child is checked when an input gets a **new reference**. Is it a new object here?
2. Create a new object: `{ ...this.ninja, level: this.ninja.level + 1 }`.
3. Best with a signal in the parent: `ninja.update((ninja) => ({ ...ninja, level: ninja.level + 1 }))`.

## Why it works

OnPush compares inputs by reference, which is one cheap check instead of looking inside every object. The deal is that you never change an object in place. Signals follow the same rule, so state in signals with new objects just works.
