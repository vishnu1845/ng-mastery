## Definition

During a navigation the router runs the checks in a fixed order: **`canDeactivate`** on the [[route|routes]] being left, then **`canActivateChild`** and **`canActivate`** from the **parent down to the child**, and only when every [[route-guard|guard]] said yes, the **[[resolver|resolvers]]**, again parent first. Guards in one array start **together**, but their results are taken in array order. Guards used to be **classes**; today they are **functions**, and old classes still work through `mapToCanActivate()`.

## Example

```ts
// FUNCTIONAL (today)
export const authGuard: CanActivateFn = () => inject(AuthState).isLoggedIn();

// CLASS-BASED (older code)
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private readonly auth = inject(AuthState);
  canActivate(): boolean {
    return this.auth.isLoggedIn();
  }
}

{ path: 'account', component: AccountPage, canActivate: mapToCanActivate([AuthGuard]) }
// or the deprecated form: canActivate: [AuthGuard]
```

## Key points

- **Measured in a test app**, leaving `/old` for `/parent/child` (each guard and resolver logs itself):

  `old: canDeactivate → parent: canActivate 1 (100 ms) → parent: canActivate 2 → parent: canActivate 1 done → parent: canActivateChild → child: canActivate → parent: resolve → child: resolve`

- **Leaving first, entering second:** `canDeactivate` ran before any `canActivate`.
- **Guards in one array start together.** `canActivate 2` started before the slow `canActivate 1` finished; the router waited for both, and the first `false` or redirect in array order wins.
- **Parent before child:** the child's guards only started after the parent's had finished.
- **Resolvers last:** no data is loaded until every guard said yes, so a blocked user never triggers the API calls.
- **Class-based guards, measured:** `canActivate: [LegacyGuard]` (a class token, deprecated) and `mapToCanActivate([LegacyGuard])` both returned `true` and ran the class once. Use `mapToCanActivate` (and `mapToCanMatch`, `mapToResolve`, …) while migrating, then turn classes into functions.

## Say it like this

"The router runs checks in a fixed order: canDeactivate on the routes being left, then canActivateChild and canActivate from parent to child, and resolvers last, only after every guard agreed. In my test app the log was exactly that, and two guards in one array started together, the fast one before the slow one finished. Guards used to be classes implementing CanActivate; today they're functions using inject. Old classes still work, and mapToCanActivate turns them into functions while migrating."
