# Write: ?q=…&page=2

Send the search text and the page as **query params**, not glued into the address. The request must be `GET /api/search?q=one piece&page=2`.

## Code

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<button (click)="search('one piece', 2)">Search</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  search(q: string, page: number) {
    this.http.get('/api/search').subscribe();
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<button (click)="search('one piece', 2)">Search</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  search(q: string, page: number) {
    this.http.get('/api/search', { params: { q, page } }).subscribe();
  }
}
```

## API

```http
GET /api/search []
```

## Checks

- The params are in the request | click "Search" | sent "GET /api/search?q=one+piece&page=2"

## Hint

The second argument of `get` is an object with options. One of them is `params`, and it takes a plain object.

## Why

`params` writes the `?` and the `&`, and it escapes spaces and special signs for you. `'/api?q=' + text` breaks as soon as somebody searches for `Tom & Jerry`.
