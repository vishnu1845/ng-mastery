# Fix: Every page is "Not found"

All links end on the 404 page. The routes are right, only their **order** is wrong.

## Code

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-manga', template: `<p>Manga list</p>` })
export class Manga {}

@Component({ selector: 'app-not-found', template: `<p>Not found</p>` })
export class NotFound {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: '**', component: NotFound },
      { path: 'manga', component: Manga },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/manga">Manga</a>
    <a routerLink="/mangas">Typo</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-manga', template: `<p>Manga list</p>` })
export class Manga {}

@Component({ selector: 'app-not-found', template: `<p>Not found</p>` })
export class NotFound {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: 'manga', component: Manga },
      { path: '**', component: NotFound },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/manga">Manga</a>
    <a routerLink="/mangas">Typo</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- A real page opens | click "Manga" | see "Manga list"
- A wrong address shows "Not found" | click "Typo" | see "Not found"

## Hint

The router reads the list from the top and takes the first route that fits. What fits `**`?

## Why

`**` fits every address, so everything after it is never reached. It always goes last. The same is true for `:id` before a fixed word: `heroes/new` must stand before `heroes/:id`.
