# Fix: No provider for a string

`API_URL` is a token, but nobody gave it a value, so the app stops with NG0201. Give the token a default value: `/api`.

## Code

```ts
import { Component, inject, InjectionToken } from '@angular/core';

export const API_URL = new InjectionToken<string>('API_URL');

@Component({
  selector: 'app-root',
  template: `<p>Calls go to {{ url }}</p>`,
})
export class App {
  protected readonly url = inject(API_URL);
}
```

## Solution

```ts
import { Component, inject, InjectionToken } from '@angular/core';

export const API_URL = new InjectionToken('API_URL', { factory: () => '/api' });

@Component({
  selector: 'app-root',
  template: `<p>Calls go to {{ url }}</p>`,
})
export class App {
  protected readonly url = inject(API_URL);
}
```

## Checks

- The page shows the address | see "Calls go to /api" | no errors

## Hint

The second argument of `InjectionToken` is an object with a `factory`: a function that returns the default value.

## Why

A string or an interface can't be asked for by its class, so a token is its name. With a `factory`, everybody gets the default, and a test or another app can still provide its own value.
