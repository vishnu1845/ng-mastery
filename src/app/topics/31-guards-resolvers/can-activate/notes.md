## Definition

A **[[route|route]] guard** is a function the router runs **before** a navigation completes, to decide whether it may go on. **`canActivate`** guards a route: return **`true`** to open it, **`false`** to stay where you are, or a **`UrlTree`** to go somewhere else instead (the login page). Guards are plain functions (`CanActivateFn`) that can `inject()` [[service|services]]. Typical uses: login, roles, feature flags.

## Example

```ts
export const authGuard: CanActivateFn = (route, state) => {
  if (inject(AuthState).user()) return true;

  // not logged in: go to /login and remember where we were going
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

export const roleGuard: CanActivateFn = (route) => {
  const roles: string[] = route.data['roles'] ?? [];
  const user = inject(AuthState).user();
  return (user && roles.includes(user.role)) || inject(Router).parseUrl('/forbidden');
};

export const routes: Routes = [
  { path: 'account', component: AccountPage, canActivate: [authGuard] },
  {
    path: 'admin',
    component: AdminPage,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
  },
];
```

## Key points

- **Measured in the demo:**

  | Logged in as                                  | Opened                            | Landed on                                |
  | --------------------------------------------- | --------------------------------- | ---------------------------------------- |
  | nobody                                        | Account                           | `…/login?returnUrl=%2F…%2Faccount`       |
  | then: log in as a user                        | (the login page used `returnUrl`) | `…/account`                              |
  | a user                                        | Admin                             | `…/forbidden` ("Forbidden: admins only") |
  | an admin (after logging in from the redirect) | Admin                             | `…/admin`                                |

- **`state.url`** is where the user was going; pass it as `returnUrl` and navigate there after login, so a bookmark or [[deep-link|deep link]] still works.
- **Several guards in one array** must all agree. The admin route needed both `authGuard` and `roleGuard`.
- **`route`** is the route being opened (`route.data`, `route.paramMap`); **`state`** is the whole target (`state.url`).
- **Guards protect the UI, not the data.** Anyone can read your JavaScript or call your API directly, so the server must check permissions too.
- **Prefer a redirect over `false`** when the user can do something about it (log in); `false` just leaves them where they were with no explanation.

## Say it like this

"A route guard is a function the router runs before a navigation completes, to decide if it may go on. canActivate guards a route: return true to open it, false to stay, or a UrlTree to redirect. In my demo, opening Account logged out sent me to login with a returnUrl, and after logging in I landed back on Account; a normal user opening Admin was sent to a forbidden page by a role guard reading route data. Guards only protect the UI, so the API must still check permissions."
