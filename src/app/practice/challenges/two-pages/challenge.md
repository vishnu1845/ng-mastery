## Task

Turn this into a small app with real pages: `/` shows `Home`, `/shows` shows `Shows`, and any other address shows `NotFound`. The menu must not reload the page, and the link of the current page gets the class **active**.

## Starter

```ts
import { ApplicationConfig, Component } from '@angular/core';
import { provideRouter, Routes } from '@angular/router';

@Component({ selector: 'app-home', template: `<h1>Welcome home</h1>` })
export class Home {}

@Component({ selector: 'app-shows', template: `<h1>All shows</h1>` })
export class Shows {}

@Component({ selector: 'app-not-found', template: `<h1>Nothing here</h1>` })
export class NotFound {}

@Component({
  selector: 'app-root',
  template: `
    <nav class="row">
      <a>Home</a>
      <a>Shows</a>
    </nav>
  `,
})
export class App {}

const routes: Routes = [];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

## Solution

```ts
import { ApplicationConfig, Component } from '@angular/core';
import { provideRouter, RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';

@Component({ selector: 'app-home', template: `<h1>Welcome home</h1>` })
export class Home {}

@Component({ selector: 'app-shows', template: `<h1>All shows</h1>` })
export class Shows {}

@Component({ selector: 'app-not-found', template: `<h1>Nothing here</h1>` })
export class NotFound {}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <nav class="row">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
        Home
      </a>
      <a routerLink="/shows" routerLinkActive="active">Shows</a>
    </nav>
    <router-outlet />
  `,
})
export class App {}

const routes: Routes = [
  { path: '', component: Home },
  { path: 'shows', component: Shows },
  { path: '**', component: NotFound },
];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

## Hints

1. Three pieces: the `routes` array, `<router-outlet />` where the page appears, and `routerLink` on the links. Add the directives to `imports`.
2. `routerLinkActive="active"` sets the class. For `/` you also need `[routerLinkActiveOptions]="{ exact: true }"`, or Home stays active everywhere.
3. `{ path: '**', component: NotFound }` catches the rest. It must be the **last** route.

## Why it works

The router compares the address with the routes from top to bottom and takes the first match, which is why `**` comes last. `routerLink` changes the address without loading the page again, so the app keeps its state.
