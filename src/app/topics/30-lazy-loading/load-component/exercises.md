# Write: Load the page only when it is opened

`Stats` is imported by the route, so its code ships with the first page. Use `loadComponent` instead. In a real app the promise comes from `import('./stats')`.

## Code

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-stats', template: `<p>Many numbers</p>` })
export class Stats {}

const loadStats = async () => {
  console.log('download');
  return Stats;
};

export const appConfig = {
  providers: [provideRouter([{ path: 'stats', component: Stats }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/stats">Stats</a>
    <a routerLink="/">Home</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-stats', template: `<p>Many numbers</p>` })
export class Stats {}

const loadStats = async () => {
  console.log('download');
  return Stats;
};

export const appConfig = {
  providers: [provideRouter([{ path: 'stats', loadComponent: loadStats }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/stats">Stats</a>
    <a routerLink="/">Home</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- Nothing is loaded before the click | see "Stats" | log ""
- The page is loaded once, on the first visit | click "Stats" | see "Many numbers" | click "Stats" | log "download"

## Hint

`loadComponent` takes a function that returns a promise of the component.

## Why

The build puts everything behind an `import()` into its own file, and the browser gets it only when somebody opens the route. For most apps, this is the biggest win for the first load.
