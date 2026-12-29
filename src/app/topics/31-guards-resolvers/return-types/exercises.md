# Predict: Who gets in?

The guard returns a **Promise**. What does the page show after the click?

## Code

```ts
import { Component } from '@angular/core';
import { CanActivateFn, provideRouter, RouterLink, RouterOutlet } from '@angular/router';

const guard: CanActivateFn = () => new Promise((resolve) => setTimeout(() => resolve(true), 50));

@Component({ selector: 'app-dojo', template: `<p>Welcome to the dojo</p>` })
export class Dojo {}

export const appConfig = {
  providers: [provideRouter([{ path: 'dojo', component: Dojo, canActivate: [guard] }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/dojo">Dojo</a>
    <router-outlet />
  `,
})
export class App {}
```

## Answers

- [ ] The dojo at once: a Promise counts as true
- [x] The dojo, after a short wait
- [ ] Nothing: a guard must return true or false

## Checks

- click "Dojo" | wait for "Welcome to the dojo" | address is "/dojo"

## Why

A guard may answer now or later: `boolean`, `UrlTree`, `RedirectCommand`, or a Promise or Observable of one of them. The router waits, and the old page stays until the answer is there.
