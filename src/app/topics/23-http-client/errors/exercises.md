# Fix: The error nobody sees

The server answers with 404, and the page stays on "Loading…". Show `No such hero` for a 404, and `Try again later` for everything else.

## Code

```ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="load(99)">Hero 99</button>
    <button (click)="load(1)">Hero 1</button>
    <p>{{ message() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  protected readonly message = signal('Pick a hero');

  load(id: number) {
    this.message.set('Loading…');
    this.http.get(`/api/heroes/${id}`).subscribe(() => this.message.set('Loaded'));
  }
}
```

## Solution

```ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="load(99)">Hero 99</button>
    <button (click)="load(1)">Hero 1</button>
    <p>{{ message() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  protected readonly message = signal('Pick a hero');

  load(id: number) {
    this.message.set('Loading…');
    this.http.get(`/api/heroes/${id}`).subscribe({
      next: () => this.message.set('Loaded'),
      error: (error: HttpErrorResponse) =>
        this.message.set(error.status === 404 ? 'No such hero' : 'Try again later'),
    });
  }
}
```

## API

```http
GET /api/heroes/99 404 { "error": "not found" }
GET /api/heroes/1 500 { "error": "broken" }
```

## Checks

- A 404 says "No such hero" | click "Hero 99" | wait for "No such hero"
- Any other error says "Try again later" | click "Hero 1" | wait for "Try again later"

## Hint

`subscribe` also takes an object: `{ next: …, error: … }`. The error has a `status`.

## Why

For `HttpClient`, every status outside 200 to 299 is an error, and it arrives as `HttpErrorResponse`. Status `0` means there was no answer at all: offline, or blocked by CORS.
