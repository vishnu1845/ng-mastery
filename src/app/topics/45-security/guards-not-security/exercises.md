# Predict: Is the page protected?

The guard says no. Can a curious visitor still read the salary?

## Code

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-admin', template: `<p>Salary of the boss: 90,000</p>` })
export class Admin {}

export const appConfig = {
  providers: [provideRouter([{ path: 'admin', component: Admin, canActivate: [() => false] }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/admin">Admin</a>
    <router-outlet />
  `,
})
export class App {}
```

## Answers

- [ ] No: the guard stops everybody
- [x] Yes: the page doesn't open, but the text is in the JavaScript files
- [ ] Yes: typing `/admin` into the address bar opens the page

## Checks

- click "Admin" | don't see "Salary"

## Why

A guard decides what the **app shows**. Everything in your bundle is already on the visitor's computer, and the browser's tools show it. Real protection is on the server: it must check every request and never send the salary.
