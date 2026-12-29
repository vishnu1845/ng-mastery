# Write: A filter you can share

"Only swords" should change the address to `/shop?type=sword`, so the reader can send the link to a friend. Set it with `routerLink` and its query params.

## Code

```ts
import { Component, input } from '@angular/core';
import {
  provideRouter,
  RouterLink,
  RouterOutlet,
  withComponentInputBinding,
} from '@angular/router';

@Component({ selector: 'app-shop', template: `<p>Filter: {{ type() ?? 'none' }}</p>` })
export class Shop {
  readonly type = input<string>();
}

export const appConfig = {
  providers: [provideRouter([{ path: 'shop', component: Shop }], withComponentInputBinding())],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/shop">All</a>
    <a routerLink="/shop">Only swords</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, input } from '@angular/core';
import {
  provideRouter,
  RouterLink,
  RouterOutlet,
  withComponentInputBinding,
} from '@angular/router';

@Component({ selector: 'app-shop', template: `<p>Filter: {{ type() ?? 'none' }}</p>` })
export class Shop {
  readonly type = input<string>();
}

export const appConfig = {
  providers: [provideRouter([{ path: 'shop', component: Shop }], withComponentInputBinding())],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/shop">All</a>
    <a routerLink="/shop" [queryParams]="{ type: 'sword' }">Only swords</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- Without a filter | click "All" | see "Filter: none"
- The filter is in the address and on the page | click "Only swords" | address is "/shop?type=sword" | see "Filter: sword"

## Hint

`[queryParams]` takes an object: its keys are the names behind the `?`.

## Why

A path param says **which** page (`/heroes/7`), a query param says **how** to show it (filter, sort, page). Query params are optional and need nothing in the route.
