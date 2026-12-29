# Write: Load and show the heroes

Get the heroes from `/api/heroes` with `HttpClient` and show their names. Then make "Add" send a `POST` with `{ name: 'Nami' }`.

## Code

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface Hero {
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="add()">Add</button>
    @for (hero of heroes(); track hero.name) {
      <p>{{ hero.name }}</p>
    }
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  protected readonly heroes = signal<Hero[]>([]);

  constructor() {
    // load the heroes here
  }

  add() {
    // send the new hero, then put it into the list
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface Hero {
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="add()">Add</button>
    @for (hero of heroes(); track hero.name) {
      <p>{{ hero.name }}</p>
    }
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  protected readonly heroes = signal<Hero[]>([]);

  constructor() {
    this.http.get<Hero[]>('/api/heroes').subscribe((heroes) => this.heroes.set(heroes));
  }

  add() {
    this.http
      .post<Hero>('/api/heroes', { name: 'Nami' })
      .subscribe((hero) => this.heroes.update((heroes) => [...heroes, hero]));
  }
}
```

## API

```http
GET /api/heroes [{ "name": "Luffy" }, { "name": "Zoro" }]
POST /api/heroes 201 { "name": "Nami" }
```

## Checks

- The heroes are loaded and shown | wait for "Luffy" | see "Zoro" | sent "GET /api/heroes"
- "Add" sends a POST and shows the answer | wait for "Luffy" | click "Add" | wait for "Nami" | sent "GET /api/heroes, POST /api/heroes"

## Hint

`this.http.get<Hero[]>('/api/heroes')` only describes the request. It is sent when you `subscribe`.

## Why

`HttpClient` returns cold Observables: no `subscribe`, no request. The type in `get<Hero[]>` is your promise to TypeScript; Angular doesn't check the answer against it.
