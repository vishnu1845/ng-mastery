# Write: Read the status of the answer

The server answers with status 206: "this is only a part of the list". But `get()` gives you only the body. Ask for the **whole response**, and show its status.

## Code

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<p>Status: {{ status() }}</p>`,
})
export class App {
  protected readonly status = signal(0);

  constructor() {
    inject(HttpClient)
      .get('/api/heroes')
      .subscribe((body) => console.log(body));
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<p>Status: {{ status() }}</p>`,
})
export class App {
  protected readonly status = signal(0);

  constructor() {
    inject(HttpClient)
      .get('/api/heroes', { observe: 'response' })
      .subscribe((response) => this.status.set(response.status));
  }
}
```

## API

```http
GET /api/heroes 206 []
```

## Checks

- The page shows the status of the answer | wait for "Status: 206"

## Hint

One option tells `get()` what you want to observe: `'body'` is the default.

## Why

With `observe: 'response'` you get an `HttpResponse` with `status`, `headers` and `body`. A header like the total number of rows is read with `response.headers.get('x-total')`.
