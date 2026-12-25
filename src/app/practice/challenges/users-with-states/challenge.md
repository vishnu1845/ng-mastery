## Task

Load the users of a team with `GET /api/teams/:team/users`. Show the right thing for each state:

- while it runs: **Loading…**
- when it fails: **Could not load the users** and a "Try again" button
- when the list is empty: **No users yet**
- otherwise the names in a list

## Starter

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface User {
  id: number;
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="load('red')">Red team</button>
    <button (click)="load('blue')">Blue team</button>
    <button (click)="load('green')">Green team</button>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  load(team: string): void {
    this.http.get<User[]>(`/api/teams/${team}/users`).subscribe({ error: () => undefined });
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface User {
  id: number;
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="load('red')">Red team</button>
    <button (click)="load('blue')">Blue team</button>
    <button (click)="load('green')">Green team</button>

    @if (loading()) {
      <p>Loading…</p>
    } @else if (failed()) {
      <p class="error">Could not load the users</p>
      <button (click)="load(team())">Try again</button>
    } @else if (users(); as users) {
      <ul>
        @for (user of users; track user.id) {
          <li>{{ user.name }}</li>
        } @empty {
          <li>No users yet</li>
        }
      </ul>
    }
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly team = signal('');
  readonly users = signal<User[] | undefined>(undefined);
  readonly loading = signal(false);
  readonly failed = signal(false);

  load(team: string): void {
    this.team.set(team);
    this.loading.set(true);
    this.failed.set(false);
    this.http.get<User[]>(`/api/teams/${team}/users`).subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }
}
```

## Hints

1. Three signals are enough: `users`, `loading` and `failed`. Set them before the request, in `next` and in `error`.
2. `subscribe({ next: …, error: … })` handles both endings.
3. Check in this order in the template: loading, failed, then the list with `@empty`.

## Why it works

Every request has four states, and most bugs come from forgetting one: the endless spinner after an error, or an empty page that looks broken. Reset `failed` when a new load starts, or the old error stays on the screen. `httpResource()` gives you the same states without writing them yourself.
