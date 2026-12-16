## Definition

**Role-based UI** ([[rbac]]) shows and allows things by what the user may do. Keep **one table** that maps roles to **permissions** (`viewer: ['read']`, `admin: ['read', 'edit', 'delete', 'manage-users']`), and let the app ask "can this user delete?", never "is this user an admin?". In [[template|templates]], a small **[[structural-directive]]** `*appCan="'delete'"` adds or removes the element and follows role changes through an [[effect]]. For pages, a **[[can-match|`canMatch`]] [[route-guard|guard]]** stops a lazy [[route|route]] before its code even downloads. The server still checks every call.

## Example

```ts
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

@Directive({ selector: '[appCan]' })
export class Can {
  readonly appCan = input.required<Permission>();
  private readonly user = inject(CurrentUser);
  private readonly template = inject(TemplateRef);
  private readonly container = inject(ViewContainerRef);
  private shown = false;

  constructor() {
    effect(() => {
      const allowed = this.user.can(this.appCan());
      if (allowed && !this.shown) this.container.createEmbeddedView(this.template);
      if (!allowed && this.shown) this.container.clear();
      this.shown = allowed;
    });
  }
}
```

```ts
export const permissionGuard: CanMatchFn = (route) =>
  inject(CurrentUser).can(route.data?.['permission']) ||
  inject(Router).createUrlTree(['/forbidden']);

{ path: 'admin', data: { permission: 'manage-users' }, canMatch: [permissionGuard],
  loadChildren: () => import('./admin/admin.routes') }
```

## Key points

- **Measured in the demo:**

  | Measured                                             | Result                                                                             |
  | ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
  | The toolbar for each role                            | viewer: Read · editor: Read, Edit · admin: Read, Edit, Delete, Manage users        |
  | admin → viewer while the toolbar is on screen        | buttons 4 → 1 · the Read button is the same element (only the others were removed) |
  | A viewer opens `/admin` (`loadChildren`), `canMatch` | `/forbidden` · admin code loaded **0** times                                       |
  | The same with `canActivate`                          | `/forbidden` · admin code loaded **1** time                                        |
  | `canActivate` with `loadComponent` instead           | `/forbidden` · loaded 0 times                                                      |
  | An admin opens `/admin`, `canMatch`                  | `/admin` · loaded 1 time · "Admin area"                                            |
  | A viewer sends `DELETE api/posts/1` anyway           | 204: the mock server has no role check, so hiding the button protected nothing     |

- **Permissions, not role names.** `*appCan="'delete'"` keeps working when you add a "moderator" role; `@if (role === 'admin')` spread over 40 templates does not.
- **`canMatch` vs `canActivate`:** the router loads `loadChildren` code while it matches the URL, then runs `canActivate`. So `canActivate` lets a viewer download the admin [[chunk|chunk]] (and read its code); `canMatch` stops before. With `loadComponent` the [[component|component]] loads after the guards, so both stop it.
- **When `canMatch` says no, the router tries the next route** with the same path, which lets you serve a different page per role on one URL. Return a `UrlTree` to redirect instead.
- **The [[directive|directive]] must react to change.** Reading the role inside an `effect()` makes a role switch update every button at once, with no reload.
- **Hiding is not security.** The browser is in the user's hands; the server must check the permission on every request (the DELETE above went through). Say this in every RBAC interview.
- Load the permissions from the server with the user (for example in [[app-initializer|`provideAppInitializer()`]] or on login), not from a role name hard-coded in the client.

## Say it like this

"I keep one table from roles to permissions and a CurrentUser service with a can method, so templates ask 'can delete', not 'is admin'. A structural directive, star appCan, creates or clears its template in an effect, so a role switch updates the screen at once. Lazy admin routes use canMatch, which runs before the code downloads. In the demo, a viewer blocked by canActivate still downloaded the admin code once, canMatch downloaded it zero times, and a hidden button's DELETE still worked, so the server must check too."
