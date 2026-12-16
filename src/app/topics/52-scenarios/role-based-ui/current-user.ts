import { inject, Service, signal } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';

export type Role = 'viewer' | 'editor' | 'admin';
export type Permission = 'read' | 'edit' | 'delete' | 'manage-users';

/** One table of who may do what: templates and guards ask it, they never compare role names. */
const PERMISSIONS: Record<Role, Permission[]> = {
  viewer: ['read'],
  editor: ['read', 'edit'],
  admin: ['read', 'edit', 'delete', 'manage-users'],
};

@Service()
export class CurrentUser {
  readonly role = signal<Role>('viewer');

  can(permission: Permission): boolean {
    return PERMISSIONS[this.role()].includes(permission);
  }
}

/**
 * For lazy routes: `data: { permission: 'manage-users' }`. canMatch runs before the route's
 * code downloads, so a viewer never loads the admin chunk.
 */
export const permissionGuard: CanMatchFn = (route) => {
  const needed = route.data?.['permission'] as Permission;
  return inject(CurrentUser).can(needed) || inject(Router).createUrlTree(['/forbidden']);
};
