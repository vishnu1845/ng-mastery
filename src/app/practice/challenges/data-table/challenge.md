## Task

Show the players in a table with everything a real one needs:

- A "Search" box for the name. Small and capital letters don't matter
- A click on the "Name" or "Goals" header sorts by it; a second click turns the order around
- **3 rows** per page, "Previous" and "Next", and **Page 1 of 3**
- A new search goes back to page 1

Search first, then sort, then cut the page.

## Starter

```ts
import { Component, computed, signal } from '@angular/core';

interface Player {
  name: string;
  goals: number;
}

const PLAYERS: Player[] = [
  { name: 'Isagi', goals: 9 },
  { name: 'Bachira', goals: 7 },
  { name: 'Rin', goals: 15 },
  { name: 'Nagi', goals: 11 },
  { name: 'Chigiri', goals: 6 },
  { name: 'Barou', goals: 12 },
  { name: 'Reo', goals: 4 },
];

@Component({
  selector: 'app-root',
  template: `
    <label for="search">Search</label>
    <input id="search" />
    <table>
      <thead>
        <tr>
          <th><button>Name</button></th>
          <th><button>Goals</button></th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
    <button>Previous</button>
    <button>Next</button>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, computed, linkedSignal, signal } from '@angular/core';

interface Player {
  name: string;
  goals: number;
}

const PLAYERS: Player[] = [
  { name: 'Isagi', goals: 9 },
  { name: 'Bachira', goals: 7 },
  { name: 'Rin', goals: 15 },
  { name: 'Nagi', goals: 11 },
  { name: 'Chigiri', goals: 6 },
  { name: 'Barou', goals: 12 },
  { name: 'Reo', goals: 4 },
];
const PAGE_SIZE = 3;

@Component({
  selector: 'app-root',
  template: `
    <label for="search">Search</label>
    <input id="search" (input)="search.set($event.target.value)" />
    <table>
      <thead>
        <tr>
          <th><button (click)="sortBy('name')">Name</button></th>
          <th><button (click)="sortBy('goals')">Goals</button></th>
        </tr>
      </thead>
      <tbody>
        @for (player of rows(); track player.name) {
          <tr>
            <td>{{ player.name }}</td>
            <td>{{ player.goals }}</td>
          </tr>
        } @empty {
          <tr>
            <td colspan="2">Nobody found</td>
          </tr>
        }
      </tbody>
    </table>
    <button [disabled]="page() === 1" (click)="page.set(page() - 1)">Previous</button>
    <button [disabled]="page() === pages()" (click)="page.set(page() + 1)">Next</button>
    <p>Page {{ page() }} of {{ pages() }}</p>
  `,
})
export class App {
  readonly search = signal('');
  readonly sort = signal<{ key: keyof Player; up: boolean } | null>(null);
  /** Back to 1 with every new search. */
  readonly page = linkedSignal({ source: this.search, computation: () => 1 });

  private readonly found = computed(() => {
    const text = this.search().trim().toLowerCase();
    return PLAYERS.filter((player) => player.name.toLowerCase().includes(text));
  });

  private readonly sorted = computed(() => {
    const sort = this.sort();
    if (!sort) return this.found();
    const { key, up } = sort;
    return [...this.found()].sort((a, b) => {
      const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
      return up ? order : -order;
    });
  });

  readonly pages = computed(() => Math.max(1, Math.ceil(this.sorted().length / PAGE_SIZE)));
  readonly rows = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.sorted().slice(start, start + PAGE_SIZE);
  });

  sortBy(key: keyof Player): void {
    this.sort.update((sort) => ({ key, up: sort?.key === key ? !sort.up : true }));
  }
}
```

## Hints

1. The state is small: `search`, `sort` (key and direction) and `page`. Everything else is a chain of `computed()`: found, then sorted, then rows.
2. `sort()` changes the array it is called on. Copy first: `[...this.found()].sort(…)`.
3. "Back to page 1 on a new search" is `linkedSignal({ source: this.search, computation: () => 1 })`. And there is always at least one page: `Math.max(1, Math.ceil(…))`.

## Why it works

A chain of computed signals reads like the task: search, sort, cut. Each step runs again only when its input changes, so going to page 2 doesn't sort again. The bugs interviewers wait for: `sort()` changing the original data, and a search on page 3 that shows an empty table.
