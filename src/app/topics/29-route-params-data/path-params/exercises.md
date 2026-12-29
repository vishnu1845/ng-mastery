# Write: One route for every hero

Add a route so that `/heroes/1` and `/heroes/2` both open `HeroPage`, and show the id from the address.

## Code

```ts
import { Component, input } from '@angular/core';
import {
  provideRouter,
  RouterLink,
  RouterOutlet,
  Routes,
  withComponentInputBinding,
} from '@angular/router';

@Component({ selector: 'app-hero-page', template: `<p>Hero number {{ id() }}</p>` })
export class HeroPage {
  readonly id = input<string>();
}

const routes: Routes = [
  // your route here
];

export const appConfig = { providers: [provideRouter(routes, withComponentInputBinding())] };

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/heroes/1">One</a>
    <a [routerLink]="['/heroes', 2]">Two</a>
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
  Routes,
  withComponentInputBinding,
} from '@angular/router';

@Component({ selector: 'app-hero-page', template: `<p>Hero number {{ id() }}</p>` })
export class HeroPage {
  readonly id = input<string>();
}

const routes: Routes = [{ path: 'heroes/:id', component: HeroPage }];

export const appConfig = { providers: [provideRouter(routes, withComponentInputBinding())] };

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/heroes/1">One</a>
    <a [routerLink]="['/heroes', 2]">Two</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- The page knows which hero it is | click "One" | see "Hero number 1"
- It follows when only the number changes | click "One" | click "Two" | address is "/heroes/2" | see "Hero number 2"

## Hint

A part of the path that can be anything starts with a colon. Its name must be the name of the input.

## Why

`:id` is a placeholder, and `withComponentInputBinding()` hands it to the input with the same name. A param is always a **string**, even when it looks like a number.
