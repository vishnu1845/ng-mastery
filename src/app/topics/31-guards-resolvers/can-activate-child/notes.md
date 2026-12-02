## Definition

**`canActivateChild`** is a [[route-guard|guard]] on a **parent** [[route|route]] that runs **every time one of its child routes is opened**, including moves between children inside the area. **`canActivate`** on the same parent runs only when you **enter** the area. So one `canActivateChild` can protect every page of a section without repeating the guard on each child.

## Example

```ts
export const routes: Routes = [
  {
    path: 'admin',
    component: AdminShell,
    canActivate: [adminEntryGuard], // entering /admin/…
    canActivateChild: [adminPageGuard], // every child, every time
    children: [
      { path: 'users', component: UsersPage },
      { path: 'settings', component: SettingsPage },
      { path: 'audit', component: AuditPage },
    ],
  },
];

export const adminPageGuard: CanActivateChildFn = (childRoute) =>
  !(childRoute.routeConfig?.path === 'settings' && inject(Locks).settingsLocked());
```

## Key points

- **Measured in the demo:**

  | Navigation                      | `canActivate` runs | `canActivateChild` runs | Result              |
  | ------------------------------- | ------------------ | ----------------------- | ------------------- |
  | Home → admin/users              | 1                  | 1                       | Users               |
  | users → settings                | 1                  | 2                       | Settings            |
  | settings → audit                | 1                  | 3                       | Audit log           |
  | lock settings, audit → settings | 1                  | 4                       | **stayed on Audit** |
  | Home → admin/users              | **2**              | 5                       | Users               |

- **`canActivate` on the parent doesn't re-run** while you stay in the area; `canActivateChild` ran on all four child navigations, so per-page rules (like a locked page) belong there.
- **The guard gets the child's route** (`childRoute`), so it can decide per page from `childRoute.data` or `routeConfig.path`.
- **It runs for children at any depth** below the parent, before their own `canActivate` guards.
- **A componentless parent** (`{ path: 'admin', canActivateChild: [...], children: [...] }`) is a common way to guard a group of routes without a layout [[component|component]].

## Say it like this

"canActivateChild is a guard on a parent route that runs every time one of its children is opened, even when moving between children. canActivate on the same parent runs only when you enter the area. In my demo, moving from users to settings to audit ran canActivateChild each time but canActivate only once, and when I locked settings, the child guard blocked just that page. So I use canActivateChild to protect every page of a section, and per-page rules, without repeating guards on each child."
