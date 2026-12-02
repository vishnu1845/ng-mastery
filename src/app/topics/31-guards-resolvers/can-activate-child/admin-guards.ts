import { inject, Service, signal } from '@angular/core';
import { CanActivateChildFn, CanActivateFn } from '@angular/router';
import { GuardLog } from '../_shared/guard-log';

/** A switch the demo flips: is the settings page locked? */
@Service()
export class AdminLocks {
  readonly settingsLocked = signal(false);
}

// ON THE PARENT: runs when you enter the admin area
export const adminEntryGuard: CanActivateFn = () => {
  inject(GuardLog).count('canActivate');
  return true;
};

// FOR EVERY CHILD: runs each time a child route is opened, even inside the area
export const adminChildGuard: CanActivateChildFn = (childRoute) => {
  inject(GuardLog).count('canActivateChild');
  return !(childRoute.routeConfig?.path === 'settings' && inject(AdminLocks).settingsLocked());
};
