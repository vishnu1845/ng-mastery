## Task

Every request to our API needs the header `Authorization: Bearer <token>`. Write an interceptor, so no component has to think about it. Two rules:

- without a token (logged out), send no header
- never send the token to `/api/public/…`

## Starter

```ts
import { HttpClient, HttpInterceptorFn, provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, Component, inject, Service, signal } from '@angular/core';

@Service()
export class Auth {
  readonly token = signal('');
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  return next(request);
};

@Component({
  selector: 'app-root',
  template: `
    <button (click)="auth.token.set('kage-7')">Log in</button>
    <button (click)="load('/api/missions')">Missions</button>
    <button (click)="load('/api/public/news')">News</button>
    <p>{{ answer() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  readonly auth = inject(Auth);
  readonly answer = signal('');

  load(url: string): void {
    this.http.get<{ text: string }>(url).subscribe({
      next: ({ text }) => this.answer.set(text),
      error: () => this.answer.set('Not allowed'),
    });
  }
}

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient()],
};
```

## Solution

```ts
import {
  HttpClient,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { ApplicationConfig, Component, inject, Service, signal } from '@angular/core';

@Service()
export class Auth {
  readonly token = signal('');
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(Auth).token();
  if (!token || request.url.startsWith('/api/public/')) return next(request);
  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

@Component({
  selector: 'app-root',
  template: `
    <button (click)="auth.token.set('kage-7')">Log in</button>
    <button (click)="load('/api/missions')">Missions</button>
    <button (click)="load('/api/public/news')">News</button>
    <p>{{ answer() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  readonly auth = inject(Auth);
  readonly answer = signal('');

  load(url: string): void {
    this.http.get<{ text: string }>(url).subscribe({
      next: ({ text }) => this.answer.set(text),
      error: () => this.answer.set('Not allowed'),
    });
  }
}

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
};
```

## Hints

1. An interceptor only runs when it is registered: `provideHttpClient(withInterceptors([authInterceptor]))`.
2. You can `inject(Auth)` inside a functional interceptor.
3. A request can't be changed. Make a copy: `request.clone({ setHeaders: { Authorization: … } })`.

## Why it works

An interceptor sees every request on its way out, so the token lives in one place. Requests are immutable, which is why you clone them: a retry must be able to send the original again. Skipping the public address matters: a token sent to the wrong place is a token given away.
