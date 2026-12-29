# Predict: In and out

Two interceptors log before the request and after the answer. In which order?

## Code

```ts
import {
  HttpClient,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { finalize } from 'rxjs';

const logAs =
  (name: string): HttpInterceptorFn =>
  (req, next) => {
    console.log(`${name} in`);
    return next(req).pipe(finalize(() => console.log(`${name} out`)));
  };

export const appConfig = {
  providers: [provideHttpClient(withInterceptors([logAs('A'), logAs('B')]))],
};

@Component({ selector: 'app-root', template: `` })
export class App {
  constructor() {
    inject(HttpClient).get('/api/me').subscribe();
  }
}
```

## Answers

- [ ] A in, A out, B in, B out
- [ ] A in, B in, A out, B out
- [x] A in, B in, B out, A out

## Checks

- wait 400 | log "A in, B in, B out, A out"

## API

```http
GET /api/me {}
```

## Why

Interceptors are like the layers of an onion: the request goes through them in the order of the array, and the answer comes back the other way round. So the first one sees the request first and the final result last.
