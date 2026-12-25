## Task

Click "Recruit": Nami appears in the list, but the title still says **Crew: 2**. "Promote Luffy" has the same problem with the power. Half of the page is right and half is old, which is worse than nothing happening.

Fix both methods. Don't touch the template or the computed values.

## Starter

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Crew: {{ size() }}, power: {{ power() }}</h1>
    <ul>
      @for (member of crew(); track member.id) {
        <li>{{ member.name }}, level {{ member.level }}</li>
      }
    </ul>
    <button (click)="recruit()">Recruit</button>
    <button (click)="promote()">Promote Luffy</button>
  `,
})
export class App {
  readonly crew = signal([
    { id: 1, name: 'Luffy', level: 1 },
    { id: 2, name: 'Zoro', level: 1 },
  ]);
  readonly size = computed(() => this.crew().length);
  readonly power = computed(() => this.crew().reduce((sum, member) => sum + member.level, 0));

  recruit(): void {
    this.crew().push({ id: 3, name: 'Nami', level: 1 });
  }

  promote(): void {
    this.crew.update((crew) => {
      crew[0].level++;
      return crew;
    });
  }
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Crew: {{ size() }}, power: {{ power() }}</h1>
    <ul>
      @for (member of crew(); track member.id) {
        <li>{{ member.name }}, level {{ member.level }}</li>
      }
    </ul>
    <button (click)="recruit()">Recruit</button>
    <button (click)="promote()">Promote Luffy</button>
  `,
})
export class App {
  readonly crew = signal([
    { id: 1, name: 'Luffy', level: 1 },
    { id: 2, name: 'Zoro', level: 1 },
  ]);
  readonly size = computed(() => this.crew().length);
  readonly power = computed(() => this.crew().reduce((sum, member) => sum + member.level, 0));

  recruit(): void {
    this.crew.update((crew) => [...crew, { id: 3, name: 'Nami', level: 1 }]);
  }

  promote(): void {
    this.crew.update((crew) =>
      crew.map((member) => (member.id === 1 ? { ...member, level: member.level + 1 } : member)),
    );
  }
}
```

## Hints

1. A signal compares the new value with the old one by reference (`Object.is`). `push()` keeps the same array, so for the signal nothing happened.
2. Create a new array: `[...crew, newMember]`.
3. In `promote()`, `update()` returns the same array it got. Use `map()`, and copy the member with `{ ...member, level: member.level + 1 }`.

## Why it works

The click makes Angular render this component again, so the list shows the changed array by luck. A `computed()` is stricter: it works again only when its signal **notifies**, and a signal notifies only for a different reference. Always give a signal a new array or object, and nothing depends on luck.
