# Write: One place for every 401

When a request fails with 401, log `go to login`. Do it once, in the interceptor, and pass the error on, so the page can still react.

## Code

```ts
import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

const errors: HttpInterceptorFn = (req, next) => next(req);

export const appConfig = { providers: [provideHttpClient(withInterceptors([errors]))] };

@Component({
  selector: 'app-root',
  template: `<button (click)="load()">Load</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  load() {
    this.http.get('/api/me').subscribe({ error: () => console.log('page knows') });
  }
}
```

## Solution

```ts
import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

const errors: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) console.log('go to login');
      return throwError(() => error);
    }),
  );

export const appConfig = { providers: [provideHttpClient(withInterceptors([errors]))] };

@Component({
  selector: 'app-root',
  template: `<button (click)="load()">Load</button>`,
})
export class App {
  private readonly http = inject(HttpClient);

  load() {
    this.http.get('/api/me').subscribe({ error: () => console.log('page knows') });
  }
}
```

## API

```http
GET /api/me 401 { "error": "no session" }
```

## Checks

- The interceptor reacts, and the page still gets the error | click "Load" | wait 400 | log "go to login, page knows"

## Hint

`next(req)` is an Observable, so you can `pipe` it. After your work, send the same error again with `throwError(() => error)`.

## Why

If the interceptor swallows the error, the page thinks the request is still running, and its spinner never stops. Handle what is the same everywhere, and let the rest go on.
