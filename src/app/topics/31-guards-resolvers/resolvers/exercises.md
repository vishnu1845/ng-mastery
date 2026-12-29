# Write: The page opens with its data

Load the hero **before** the page opens. Write the resolver: it calls `loadHero` with the `id` of the route.

## Code

```ts
import { Component, input } from '@angular/core';
import {
  provideRouter,
  ResolveFn,
  RouterLink,
  RouterOutlet,
  withComponentInputBinding,
} from '@angular/router';

const loadHero = async (id: string) => `Hero ${id}, ready`;

const heroResolver: ResolveFn<string> = () => '???';

@Component({ selector: 'app-hero-page', template: `<p>{{ hero() }}</p>` })
export class HeroPage {
  readonly hero = input.required<string>();
}

export const appConfig = {
  providers: [
    provideRouter(
      [{ path: 'heroes/:id', component: HeroPage, resolve: { hero: heroResolver } }],
      withComponentInputBinding(),
    ),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/heroes/7">Hero 7</a>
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
  ResolveFn,
  RouterLink,
  RouterOutlet,
  withComponentInputBinding,
} from '@angular/router';

const loadHero = async (id: string) => `Hero ${id}, ready`;

const heroResolver: ResolveFn<string> = (route) => loadHero(route.paramMap.get('id')!);

@Component({ selector: 'app-hero-page', template: `<p>{{ hero() }}</p>` })
export class HeroPage {
  readonly hero = input.required<string>();
}

export const appConfig = {
  providers: [
    provideRouter(
      [{ path: 'heroes/:id', component: HeroPage, resolve: { hero: heroResolver } }],
      withComponentInputBinding(),
    ),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/heroes/7">Hero 7</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- The page has its hero right away | click "Hero 7" | wait for "Hero 7, ready"

## Hint

The resolver gets the route as its first argument: `route.paramMap.get('id')`. It may return a Promise.

## Why

The router waits for the resolver and puts the result into the route's data, here into the input `hero`. The page never sees an empty state, but the click feels slow when the server is slow.
