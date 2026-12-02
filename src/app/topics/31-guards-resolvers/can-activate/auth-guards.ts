import { inject } from '@angular/core';
import { CanActivateFn, createUrlTreeFromSnapshot } from '@angular/router';
import { AuthState } from '../_shared/auth-state';

/** Logged in? Go on. If not, go to the login page, and come back here after. */
export const authGuard: CanActivateFn = (route, state) => {
  if (inject(AuthState).user()) return true;

  // ../login: a sibling of this route (in a real app, usually just '/login')
  return createUrlTreeFromSnapshot(route, ['../login'], { returnUrl: state.url });
};

/** Has one of the roles in the route's data.roles? If not, show the "forbidden" page. */
export const roleGuard: CanActivateFn = (route) => {
  const roles: string[] = route.data['roles'] ?? [];
  const user = inject(AuthState).user();
  if (user && roles.includes(user.role)) return true;

  return createUrlTreeFromSnapshot(route, ['../forbidden']);
};
