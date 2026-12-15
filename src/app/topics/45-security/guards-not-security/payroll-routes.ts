import { ChangeDetectionStrategy, Component, inject, Injectable } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router, Routes } from '@angular/router';

/** The role the UI believes the user has. It lives in the browser, so the user can change it. */
@Injectable({ providedIn: 'root' })
export class RoleStore {
  role(): string {
    return localStorage.getItem('demo_role') ?? 'guest';
  }
}

const isAdmin = () => inject(RoleStore).role() === 'admin' || inject(Router).parseUrl('/login');
export const adminGuard: CanActivateFn = () => isAdmin();
export const adminMatch: CanMatchFn = () => isAdmin();

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h4>Login</h4><p>Admins only</p>',
})
export class LoginPage {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h4>Home</h4>',
})
export class HomePage {}

/** How many times the router downloaded the payroll page. */
export const loads = { count: 0 };
const payrollPage = () => {
  loads.count++;
  return import('./payroll-page');
};

/** The guard runs on navigation: the UI hides the page from guests. */
export const PAYROLL_ROUTES: Routes = [
  { path: 'payroll', canActivate: [adminGuard], loadComponent: payrollPage },
  { path: 'login', component: LoginPage },
  { path: '**', component: HomePage },
];

/** The same with canMatch: a guest's router never even downloads the page. */
export const PAYROLL_MATCH_ROUTES: Routes = [
  { path: 'payroll', canMatch: [adminMatch], loadComponent: payrollPage },
  { path: 'login', component: LoginPage },
  { path: '**', component: HomePage },
];
