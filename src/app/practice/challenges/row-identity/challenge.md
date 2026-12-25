## Task

Tick "Zoro" and then click "Luffy leaves": now **Nami** is ticked. The data is right, but the page keeps the wrong elements.

Find the one word that causes it.

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="crew.set(crew().slice(1))">{{ crew()[0].name }} leaves</button>
    <ul>
      @for (member of crew(); track $index) {
        <li>
          <label><input type="checkbox" /> {{ member.name }}</label>
        </li>
      }
    </ul>
  `,
})
export class App {
  readonly crew = signal([
    { id: 1, name: 'Luffy' },
    { id: 2, name: 'Zoro' },
    { id: 3, name: 'Nami' },
  ]);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="crew.set(crew().slice(1))">{{ crew()[0].name }} leaves</button>
    <ul>
      @for (member of crew(); track member.id) {
        <li>
          <label><input type="checkbox" /> {{ member.name }}</label>
        </li>
      }
    </ul>
  `,
})
export class App {
  readonly crew = signal([
    { id: 1, name: 'Luffy' },
    { id: 2, name: 'Zoro' },
    { id: 3, name: 'Nami' },
  ]);
}
```

## Hints

1. The tick is not in the data. It lives in the `<input>` element on the page.
2. `track $index` says "row 2 is always the same row", whoever is in it.
3. Track something that belongs to the item: `track member.id`.

## Why it works

Angular uses `track` to decide which element belongs to which item. With `$index`, removing the first item makes Angular delete the **last** element and change the texts of the others, so ticks, focus and typed text stay behind on the wrong row. `$index` is fine only for a list that never changes its order.
