# Fix: The page that shows the old hero

Go to hero 1, then to hero 2: the address changes, the text doesn't. The page reads the **snapshot** once. Read it so that it follows.

## Code

```ts
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, provideRouter, RouterLink, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

@Component({ selector: 'app-hero-page', template: `<p>Hero number {{ id }}</p>` })
export class HeroPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly id = this.route.snapshot.paramMap.get('id');
}

export const appConfig = {
  providers: [provideRouter([{ path: 'heroes/:id', component: HeroPage }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/heroes/1">One</a>
    <a routerLink="/heroes/2">Two</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, provideRouter, RouterLink, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

@Component({ selector: 'app-hero-page', template: `<p>Hero number {{ id() }}</p>` })
export class HeroPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id'))));
}

export const appConfig = {
  providers: [provideRouter([{ path: 'heroes/:id', component: HeroPage }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/heroes/1">One</a>
    <a routerLink="/heroes/2">Two</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- The first page is right | click "One" | see "Hero number 1"
- The next one too | click "One" | click "Two" | see "Hero number 2"

## Hint

`this.route.paramMap` is an Observable that sends every change. `toSignal` and `map` are already imported.

## Why

From hero 1 to hero 2 the route is the same, so Angular **keeps** the component and only changes the params. Fields are not worked out again. The Observable, or an `input()` with `withComponentInputBinding()`, follows.
