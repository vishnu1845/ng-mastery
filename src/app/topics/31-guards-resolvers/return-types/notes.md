## Definition

A [[route-guard|guard]] returns a **`GuardResult`**: **`true`** (go on), **`false`** (cancel), a **`UrlTree`** (redirect), or a **`RedirectCommand`** (redirect with options, like `skipLocationChange`). It may return it directly, or later through a **`Promise`** or an **`Observable`**; the router waits for the first value. A guard that **throws** fails the navigation.

## Example

```ts
type GuardResult = boolean | UrlTree | RedirectCommand;
type MaybeAsync<T> = T | Observable<T> | Promise<T>;

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (inject(AuthState).user()) return true;

  // show the login page, but keep /account in the address bar
  return new RedirectCommand(router.parseUrl('/login'), { skipLocationChange: true });
};

// async: wait for the server
export const sessionGuard: CanActivateFn = () =>
  inject(SessionApi)
    .check()
    .pipe(map((ok) => ok || inject(Router).parseUrl('/login')));
```

## Key points

- **Measured in test apps** (start on `/home`, open a guarded `/shop`):

  | The guard returns                                              | `navigateByUrl()`              | Router URL | Address bar | Shows     |
  | -------------------------------------------------------------- | ------------------------------ | ---------- | ----------- | --------- |
  | `true`                                                         | `true`                         | /shop      | /shop       | Shop page |
  | `false`                                                        | `false`                        | /home      | /home       | Home page |
  | `parseUrl('/login')` (a `UrlTree`)                             | `true`                         | /login     | /login      | Log in    |
  | `new RedirectCommand(…'/login', { skipLocationChange: true })` | `true`                         | /login     | **/home**   | Log in    |
  | a Promise of `true` after 300 ms                               | `true` after ~300 ms           | /shop      | /shop       | Shop page |
  | `of(false, true)`                                              | `false`                        | /home      | /home       | Home page |
  | `NEVER` (an Observable that never emits)                       | **still waiting after 1 s**    | /home      | /home       | Home page |
  | throws "auth service down"                                     | **throws** "auth service down" | /home      | /home       | Home page |

- **Only the first value counts**: `of(false, true)` was `false`. The router takes one value and unsubscribes.
- **A guard that never answers freezes the navigation.** Give HTTP checks a `timeout()` and a `catchError()` that returns a decision.
- **Errors become `NavigationError`**: catch them in the guard (`catchError(() => of(false))`) or with `withNavigationErrorHandler()`.
- **`UrlTree` vs `RedirectCommand`:** a `UrlTree` redirects plainly; `RedirectCommand` adds navigation options (`skipLocationChange`, `replaceUrl`, `state`). In Angular 22 it is also an `Error`, so a guard or [[resolver|resolver]] can **throw** it to redirect.
- **Redirects return `true`** from the original `navigate()`: the new navigation succeeded.

## Say it like this

"A guard returns true, false, a UrlTree to redirect, or a RedirectCommand, which is a redirect with options like skipLocationChange. It can return it directly or through a Promise or Observable, and the router takes only the first value. In my test apps, a RedirectCommand with skipLocationChange showed the login page while the address bar kept /home, of(false, true) counted as false, and an Observable that never emitted left the navigation waiting forever. A guard that throws fails the navigation, so I catch errors inside it."
