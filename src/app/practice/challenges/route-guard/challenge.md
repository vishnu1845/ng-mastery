## Task

`/account` is only for logged-in users. Write a guard that sends everybody else to `/login` **with the address they wanted**: `/login?returnUrl=/account`. After "Log in" they should land on that page.

## Starter

```ts
import { ApplicationConfig, Component, inject, Service, signal } from '@angular/core';
import {
  ActivatedRoute,
  CanActivateFn,
  provideRouter,
  Router,
  RouterLink,
  RouterOutlet,
  Routes,
} from '@angular/router';

@Service()
export class Auth {
  readonly loggedIn = signal(false);
}

export const authGuard: CanActivateFn = () => {
  return true;
};

@Component({ selector: 'app-home', template: `<h1>Public page</h1>` })
export class Home {}

@Component({ selector: 'app-account', template: `<h1>Your account</h1>` })
export class Account {}

@Component({
  selector: 'app-login',
  template: `
    <h1>Please log in</h1>
    <button (click)="logIn()">Log in</button>
  `,
})
export class Login {
  private readonly auth = inject(Auth);

  logIn(): void {
    this.auth.loggedIn.set(true);
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav class="row">
      <a routerLink="/">Home</a>
      <a routerLink="/account">Account</a>
    </nav>
    <router-outlet />
  `,
})
export class App {}

const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'account', component: Account },
];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

## Solution

```ts
import { ApplicationConfig, Component, inject, Service, signal } from '@angular/core';
import {
  ActivatedRoute,
  CanActivateFn,
  provideRouter,
  Router,
  RouterLink,
  RouterOutlet,
  Routes,
} from '@angular/router';

@Service()
export class Auth {
  readonly loggedIn = signal(false);
}

export const authGuard: CanActivateFn = (_route, state) =>
  inject(Auth).loggedIn() ||
  inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });

@Component({ selector: 'app-home', template: `<h1>Public page</h1>` })
export class Home {}

@Component({ selector: 'app-account', template: `<h1>Your account</h1>` })
export class Account {}

@Component({
  selector: 'app-login',
  template: `
    <h1>Please log in</h1>
    <button (click)="logIn()">Log in</button>
  `,
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  logIn(): void {
    this.auth.loggedIn.set(true);
    void this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') ?? '/');
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav class="row">
      <a routerLink="/">Home</a>
      <a routerLink="/account">Account</a>
    </nav>
    <router-outlet />
  `,
})
export class App {}

const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'account', component: Account, canActivate: [authGuard] },
];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

## Hints

1. A guard returns `true`, `false`, or a **UrlTree**, which means "go there instead": `inject(Router).createUrlTree(['/login'], …)`.
2. The wanted address is in the second parameter: `(_route, state) => … state.url`.
3. In `Login`, read `returnUrl` from `ActivatedRoute` and use `router.navigateByUrl(…)`. Don't forget `canActivate: [authGuard]` on the route.

## Why it works

Return a `UrlTree` instead of calling `navigate()` in the guard: the router then does one clean redirect. Remember that a guard only protects the **page**. Anybody can call your API directly, so the server must check the user too. Say that in an interview.
