# Fix: The token that is never sent

The interceptor changes the request, but the server never sees the header. Fix it.

## Code

```ts
import {
  HttpClient,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject } from '@angular/core';

const auth: HttpInterceptorFn = (req, next) => {
  req.clone({ setHeaders: { Authorization: 'Bearer abc' } });
  return next(req);
};

const log: HttpInterceptorFn = (req, next) => {
  console.log(req.headers.get('Authorization') ?? 'no token');
  return next(req);
};

export const appConfig = { providers: [provideHttpClient(withInterceptors([auth, log]))] };

@Component({
  selector: 'app-root',
  template: `<button (click)="load()">Load</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  load() {
    this.http.get('/api/me').subscribe();
  }
}
```

## Solution

```ts
import {
  HttpClient,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject } from '@angular/core';

const auth: HttpInterceptorFn = (req, next) => {
  return next(req.clone({ setHeaders: { Authorization: 'Bearer abc' } }));
};

const log: HttpInterceptorFn = (req, next) => {
  console.log(req.headers.get('Authorization') ?? 'no token');
  return next(req);
};

export const appConfig = { providers: [provideHttpClient(withInterceptors([auth, log]))] };

@Component({
  selector: 'app-root',
  template: `<button (click)="load()">Load</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  load() {
    this.http.get('/api/me').subscribe();
  }
}
```

## API

```http
GET /api/me { "name": "Itachi" }
```

## Checks

- The request carries the token | click "Load" | log "Bearer abc"

## Hint

`clone()` doesn't change the request, it returns a **new** one. Who gets it?

## Why

Requests are immutable: that is safe, because a retry sends the original again. So an interceptor passes the copy on: `next(req.clone(…))`.
