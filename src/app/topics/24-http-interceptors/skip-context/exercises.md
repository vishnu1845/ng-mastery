# Write: Not this one

The interceptor adds a token to every request. The public weather API must not get it. Read the `PUBLIC` token from the request's context, and set it for this call.

## Code

```ts
import {
  HttpClient,
  HttpContext,
  HttpContextToken,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject } from '@angular/core';

const PUBLIC = new HttpContextToken(() => false);

const auth: HttpInterceptorFn = (req, next) => {
  console.log(req.url, 'token');
  return next(req);
};

export const appConfig = { providers: [provideHttpClient(withInterceptors([auth]))] };

@Component({
  selector: 'app-root',
  template: `<button (click)="load()">Load</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  load() {
    this.http.get('/api/me').subscribe();
    this.http.get('/api/weather').subscribe();
  }
}
```

## Solution

```ts
import {
  HttpClient,
  HttpContext,
  HttpContextToken,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject } from '@angular/core';

const PUBLIC = new HttpContextToken(() => false);

const auth: HttpInterceptorFn = (req, next) => {
  if (req.context.get(PUBLIC)) return next(req);
  console.log(req.url, 'token');
  return next(req);
};

export const appConfig = { providers: [provideHttpClient(withInterceptors([auth]))] };

@Component({
  selector: 'app-root',
  template: `<button (click)="load()">Load</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  load() {
    this.http.get('/api/me').subscribe();
    this.http.get('/api/weather', { context: new HttpContext().set(PUBLIC, true) }).subscribe();
  }
}
```

## API

```http
GET /api/me {}
GET /api/weather {}
```

## Checks

- Only `/api/me` gets the token | click "Load" | log "/api/me token"
- Both requests are sent | click "Load" | sent "GET /api/me, GET /api/weather"

## Hint

The call says `{ context: new HttpContext().set(PUBLIC, true) }`, the interceptor asks `req.context.get(PUBLIC)`.

## Why

The context travels with the request inside your app and is never sent to the server. It is cleaner than a list of addresses in the interceptor, which somebody forgets to update.
