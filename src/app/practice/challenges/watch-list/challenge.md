## Task

Show the list of shows, let the user add one and remove one, and show **"Nothing to watch"** when the list is empty. Don't add a show with an empty name.

## Starter

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="name">Show</label>
    <input id="name" #name />
    <button>Add</button>

    <ul>
      <!-- one <li> per show, each with a "Remove" button -->
    </ul>
  `,
})
export class App {
  readonly shows = signal(['One Piece', 'Death Note']);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <label for="name">Show</label>
    <input id="name" #name />
    <button (click)="add(name.value); name.value = ''">Add</button>

    <ul>
      @for (show of shows(); track show) {
        <li>
          {{ show }}
          <button (click)="remove(show)">Remove</button>
        </li>
      } @empty {
        <li>Nothing to watch</li>
      }
    </ul>
  `,
})
export class App {
  readonly shows = signal(['One Piece', 'Death Note']);

  add(name: string): void {
    const show = name.trim();
    if (show) this.shows.update((shows) => [...shows, show]);
  }

  remove(show: string): void {
    this.shows.update((shows) => shows.filter((item) => item !== show));
  }
}
```

## Hints

1. `@for (show of shows(); track show) { <li>…</li> } @empty { … }`: the `@empty` block renders when the list has no items.
2. Never change the array in place. Set a new one: `shows.update((shows) => [...shows, show])`.
3. `filter()` gives you a new array without the removed show.

## Why it works

`track` tells Angular which row belongs to which item, so removing one show removes one `<li>` and leaves the rest alone. A new array each time matters because a signal only notifies when its value is a different reference.
