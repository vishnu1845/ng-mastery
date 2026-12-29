# Fix: The tab that never opens

`/settings/theme` shows the settings page, but the theme tab is missing. The routes are right.

## Code

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-theme', template: `<p>Dark or light?</p>` })
export class Theme {}

@Component({
  selector: 'app-settings',
  imports: [RouterOutlet],
  template: `<h2>Settings</h2>`,
})
export class Settings {}

export const appConfig = {
  providers: [
    provideRouter([
      {
        path: 'settings',
        component: Settings,
        children: [{ path: 'theme', component: Theme }],
      },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/settings/theme">Theme</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-theme', template: `<p>Dark or light?</p>` })
export class Theme {}

@Component({
  selector: 'app-settings',
  imports: [RouterOutlet],
  template: `
    <h2>Settings</h2>
    <router-outlet />
  `,
})
export class Settings {}

export const appConfig = {
  providers: [
    provideRouter([
      {
        path: 'settings',
        component: Settings,
        children: [{ path: 'theme', component: Theme }],
      },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/settings/theme">Theme</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- The tab shows up inside the settings | click "Theme" | see "Settings" | see "Dark or light?"

## Hint

The outlet of `App` holds `Settings`. Who holds `Theme`?

## Why

A child route is shown in the outlet of its **parent** component. So every level of nested routes needs its own `<router-outlet />`, and the parent's page stays while the child changes.
