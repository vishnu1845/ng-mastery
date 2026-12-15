import { Component, inject, Injectable, signal } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';

/** Who is signed in. Tests flip it. */
@Injectable({ providedIn: 'root' })
export class Session {
  readonly user = signal<string | null>(null);
}

/** Lets signed-in users in; sends everyone else to /login. */
export const authGuard: CanActivateFn = () =>
  inject(Session).user() !== null || inject(Router).parseUrl('/login');

@Component({
  template: `<h4>Kitchen</h4>
    <p>Welcome, {{ session.user() }}</p>`,
})
export class KitchenPage {
  protected readonly session = inject(Session);
}

@Component({ template: `<h4>Login</h4>` })
export class LoginPage {}

export const ROUTES: Routes = [
  { path: 'kitchen', component: KitchenPage, canActivate: [authGuard] },
  { path: 'login', component: LoginPage },
];
