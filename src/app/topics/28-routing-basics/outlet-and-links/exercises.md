# Fix: The address changes, the page doesn't

Click "Heroes": the address is `/heroes`, but no page appears. Something is missing in the template.

## Code

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-heroes', template: `<p>All Might, Deku</p>` })
export class Heroes {}

export const appConfig = {
  providers: [provideRouter([{ path: 'heroes', component: Heroes }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `<a routerLink="/heroes">Heroes</a>`,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-heroes', template: `<p>All Might, Deku</p>` })
export class Heroes {}

export const appConfig = {
  providers: [provideRouter([{ path: 'heroes', component: Heroes }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `<a routerLink="/heroes">Heroes</a> <router-outlet />`,
})
export class App {}
```

## Checks

- The link opens the page | click "Heroes" | address is "/heroes" | see "All Might, Deku"

## Hint

The router must know **where** to put the page. There is an element for that, and it is already imported.

## Why

The router finds the component for the address and puts it right after `<router-outlet />`. No outlet, no place, and Angular doesn't complain about it.
