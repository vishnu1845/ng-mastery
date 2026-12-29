# Write: A refresh button

"Refresh" should ask the server again, although nothing changed in the page. The number of requests must grow.

## Code

```ts
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button>Refresh</button>
    <p>Status: {{ news.status() }}</p>
  `,
})
export class App {
  protected readonly news = httpResource<string[]>(() => '/api/news');
}
```

## Solution

```ts
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="news.reload()">Refresh</button>
    <p>Status: {{ news.status() }}</p>
  `,
})
export class App {
  protected readonly news = httpResource<string[]>(() => '/api/news');
}
```

## API

```http
GET /api/news 400ms ["One Piece is back"]
```

## Checks

- It loads once by itself | wait for "Status: resolved" | sent "GET /api/news"
- "Refresh" loads again | wait for "Status: resolved" | click "Refresh" | see "Status: reloading" | wait for "Status: resolved" | sent "GET /api/news, GET /api/news"

## Hint

A resource has a method for exactly this.

## Why

`reload()` runs the loader again with the same params. The status is then `reloading`, not `loading`, and `value()` keeps the old data, so the page doesn't have to go empty.
