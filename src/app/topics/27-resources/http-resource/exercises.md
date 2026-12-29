# Write: One line for a GET

Load `/api/heroes/1` with `httpResource`, and show the name when it is there.

## Code

```ts
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Hero {
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="id.set(2)">Next</button>
    <!-- the name goes here -->
  `,
})
export class App {
  protected readonly id = signal(1);
}
```

## Solution

```ts
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Hero {
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <button (click)="id.set(2)">Next</button>
    @if (hero.hasValue()) {
      <p>{{ hero.value().name }}</p>
    }
  `,
})
export class App {
  protected readonly id = signal(1);
  protected readonly hero = httpResource<Hero>(() => `/api/heroes/${this.id()}`);
}
```

## API

```http
GET /api/heroes/1 { "name": "Deku" }
GET /api/heroes/2 { "name": "Bakugo" }
```

## Checks

- The first hero is loaded | wait for "Deku" | sent "GET /api/heroes/1"
- "Next" loads the other one | wait for "Deku" | click "Next" | wait for "Bakugo" | sent "GET /api/heroes/1, GET /api/heroes/2"

## Hint

Give it a **function** that returns the address: `httpResource<Hero>(() => …)`. Only then can it follow `id()`.

## Why

`httpResource` is `resource()` on top of `HttpClient`, so your interceptors run too. It is for reading only: for POST, PUT and DELETE, call `HttpClient` yourself.
