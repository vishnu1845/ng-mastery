import {
  ApplicationRef,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
} from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { withApi } from '../_shared/scenario-api';
import { CurrentUser, Permission, permissionGuard, Role } from './current-user';
import { PostActions } from './post-actions';

@Component({ selector: 'app-role-home', template: '<p>Home</p>' })
class RoleHome {}

@Component({ selector: 'app-forbidden', template: "<p>You don't have access to this page.</p>" })
class Forbidden {}

@Component({ selector: 'app-admin-area', template: '<p class="admin">Admin area</p>' })
class AdminArea {}

/** The same check as permissionGuard, written as a canActivate guard. */
const activateGuard: CanActivateFn = (route) =>
  inject(CurrentUser).can(route.data['permission'] as Permission) ||
  inject(Router).createUrlTree(['/forbidden']);

type Guard = 'canMatch' | 'canActivate';
type Lazy = 'loadChildren' | 'loadComponent';

/** Routes whose lazy admin area counts how often its code is loaded. */
function adminRoutes(guard: Guard, lazy: Lazy, loads: { count: number }): Routes {
  const load = <T>(value: T) => {
    loads.count++;
    return Promise.resolve(value);
  };
  return [
    { path: '', component: RoleHome },
    { path: 'forbidden', component: Forbidden },
    {
      path: 'admin',
      data: { permission: 'manage-users' },
      ...(lazy === 'loadChildren'
        ? { loadChildren: () => load([{ path: '', component: AdminArea }]) }
        : { loadComponent: () => load(AdminArea) }),
      ...(guard === 'canMatch'
        ? { canMatch: [permissionGuard] }
        : { canActivate: [activateGuard] }),
    },
  ];
}

const buttons = (host: HTMLElement) =>
  [...host.querySelectorAll('.actions button')].map((button) => button.textContent!.trim());

@Component({
  selector: 'app-role-based-ui-demo',
  imports: [CaseList, PostActions],
  templateUrl: './role-based-ui-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class RoleBasedUiDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** The toolbar with its own CurrentUser, attached so the directive's effects run. */
  private toolbar(run: (host: HTMLElement, user: CurrentUser) => Promise<string>): Promise<string> {
    const injector = createEnvironmentInjector([CurrentUser], this.env);
    return measure(
      PostActions,
      injector,
      async (box) => {
        await this.appRef.whenStable();
        return run(box.host, injector.get(CurrentUser));
      },
      { attach: true },
    ).finally(() => injector.destroy());
  }

  private visit(guard: Guard, role: Role, lazy: Lazy = 'loadChildren'): Promise<string> {
    const loads = { count: 0 };
    return inSandbox(adminRoutes(guard, lazy, loads), async (box) => {
      box.injector.get(CurrentUser).role.set(role);
      await box.go('/admin');
      const screen = box.host.querySelector('p')?.textContent;
      return `URL: ${box.router.url} · admin code loaded: ${loads.count} times · screen: ${screen}`;
    });
  }

  protected readonly cases: Case[] = [
    {
      code: "The toolbar for each role: *appCan='read' | 'edit' | 'delete' | 'manage-users'",
      run: () =>
        this.toolbar(async (host, user) => {
          const seen: string[] = [];
          for (const role of ['viewer', 'editor', 'admin'] as Role[]) {
            user.role.set(role);
            await this.appRef.whenStable();
            seen.push(`${role}: ${buttons(host).join(', ')}`);
          }
          return seen.join(' · ');
        }),
    },
    {
      code: 'admin → viewer while the toolbar is on screen',
      run: () =>
        this.toolbar(async (host, user) => {
          user.role.set('admin');
          await this.appRef.whenStable();
          const before = buttons(host).length;
          const read = host.querySelector('.actions button');
          user.role.set('viewer');
          await this.appRef.whenStable();
          return `buttons ${before} → ${buttons(host).length} · the Read button is the same element: ${read === host.querySelector('.actions button')}`;
        }),
    },
    {
      code: 'A viewer opens /admin (loadChildren), guarded by canMatch',
      run: () => this.visit('canMatch', 'viewer'),
    },
    {
      code: 'A viewer opens /admin (loadChildren), guarded by canActivate',
      run: () => this.visit('canActivate', 'viewer'),
    },
    {
      code: 'A viewer opens /admin (loadComponent), guarded by canActivate',
      run: () => this.visit('canActivate', 'viewer', 'loadComponent'),
    },
    {
      code: 'An admin opens /admin (loadChildren), guarded by canMatch',
      run: () => this.visit('canMatch', 'admin'),
    },
    {
      code: 'A viewer sends DELETE api/posts/1 anyway (the button was hidden, not the API)',
      run: () =>
        withApi(this.env, {}, async (api) => {
          const response = await firstValueFrom(
            api.http.delete('api/posts/1', { observe: 'response' }),
          );
          return `DELETE api/posts/1 → ${response.status}: the mock server has no role check`;
        }),
    },
  ];
}
