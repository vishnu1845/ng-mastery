# Fix: Home is always highlighted

Open "Heroes": both links are marked as active, because `/` is the start of every address. Mark "Home" only on the home page.

## Code

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-page', template: `<p>A page</p>` })
export class Page {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: '', component: Page },
      { path: 'heroes', component: Page },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <a routerLink="/" routerLinkActive="active">Home</a>
    <a routerLink="/heroes" routerLinkActive="active">Heroes</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-page', template: `<p>A page</p>` })
export class Page {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: '', component: Page },
      { path: 'heroes', component: Page },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
    <a routerLink="/heroes" routerLinkActive="active">Heroes</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- On the home page, "Home" is active | 1 of "a.active" | "a.active" says "Home"
- On "Heroes", only "Heroes" is active | click "Heroes" | 1 of "a.active" | "a.active" says "Heroes"

## Hint

`routerLinkActive` has a friend called `routerLinkActiveOptions`. The link must match **exactly**.

## Why

By default a link counts as active when the address **starts** with it, which is right for `/heroes` on `/heroes/7`. For the home link, `/`, that is always true, so it needs `{ exact: true }`.
