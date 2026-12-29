# Fix: The guard that blocks without a word

A visitor who is not logged in clicks "Profile" and nothing happens. Send them to `/login` instead of only saying no.

## Code

```ts
import { Component, inject } from '@angular/core';
import { CanActivateFn, provideRouter, Router, RouterLink, RouterOutlet } from '@angular/router';

const loggedIn = false;

const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  console.log('guard for', router.url);
  return loggedIn;
};

@Component({ selector: 'app-profile', template: `<p>Your secrets</p>` })
export class Profile {}

@Component({ selector: 'app-login', template: `<p>Please log in</p>` })
export class Login {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: 'profile', component: Profile, canActivate: [authGuard] },
      { path: 'login', component: Login },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/profile">Profile</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, inject } from '@angular/core';
import { CanActivateFn, provideRouter, Router, RouterLink, RouterOutlet } from '@angular/router';

const loggedIn = false;

const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  console.log('guard for', router.url);
  return loggedIn || router.createUrlTree(['/login']);
};

@Component({ selector: 'app-profile', template: `<p>Your secrets</p>` })
export class Profile {}

@Component({ selector: 'app-login', template: `<p>Please log in</p>` })
export class Login {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: 'profile', component: Profile, canActivate: [authGuard] },
      { path: 'login', component: Login },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/profile">Profile</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- The visitor lands on the login page | click "Profile" | address is "/login" | see "Please log in" | don't see "secrets"

## Hint

A guard can return more than true and false: also an address. `router.createUrlTree(['/login'])` makes one.

## Why

`false` only stops the navigation, and the user sees a dead link. A `UrlTree` stops it **and** goes somewhere else, in one step. Better than `router.navigate()` in the guard, which starts a second navigation while the first still runs.
