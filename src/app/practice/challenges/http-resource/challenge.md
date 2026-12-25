## Task

Show the hero of the current `id`. "Next" and "Previous" change the id, and the hero must follow by itself. Show **Loading…** while it loads, and **Hero not found** when the id doesn't exist (there are only three heroes).

Use **httpResource()**, without `subscribe()`.

## Starter

```ts
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Hero {
  id: number;
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button [disabled]="id() === 1" (click)="id.set(id() - 1)">Previous</button>
    <button (click)="id.set(id() + 1)">Next</button>
    <h1>Hero {{ id() }}</h1>
  `,
})
export class App {
  readonly id = signal(1);
}
```

## Solution

```ts
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Hero {
  id: number;
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button [disabled]="id() === 1" (click)="id.set(id() - 1)">Previous</button>
    <button (click)="id.set(id() + 1)">Next</button>
    <h1>Hero {{ id() }}</h1>

    @if (hero.isLoading()) {
      <p>Loading…</p>
    } @else if (hero.error()) {
      <p class="error">Hero not found</p>
    } @else if (hero.hasValue()) {
      <p>{{ hero.value().name }}</p>
    }
  `,
})
export class App {
  readonly id = signal(1);
  readonly hero = httpResource<Hero>(() => `/api/heroes/${this.id()}`);
}
```

## Hints

1. ``httpResource<Hero>(() => `/api/heroes/${this.id()}`)``: the function reads the signal, so a new id sends a new request.
2. The resource has signals for every state: `isLoading()`, `error()`, `hasValue()` and `value()`.
3. After an error `value()` throws, so check `error()` or `hasValue()` before you read it.

## Why it works

A resource is data that depends on signals. When `id` changes, it cancels the old request and starts a new one, so quick clicks can't show the wrong hero. It is made for reading data. For saving, use `HttpClient` with `post()` or `put()`.
