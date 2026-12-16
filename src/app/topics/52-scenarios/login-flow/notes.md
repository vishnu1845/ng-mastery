## Definition

A **login flow** has four parts that interviewers ask for together. An **auth [[service]]** posts the username and password and keeps the token (a [[jwt]]) and the user in [[signal|signals]]. An **[[interceptor]]** adds `Authorization: Bearer …` to your own API calls and signs out when the server answers 401. A **[[route-guard]]** (`canActivate`) sends signed-out users to `/login?returnUrl=/account`. The **login page** sends the user back to `returnUrl` after signing in, but only when it is a path inside the app, never an [[open-redirect]].

## Example

```ts
/** Adds the token to our own API calls only, and signs out when the server says 401. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const token = auth.token();
  const ours = req.url.startsWith('api/'); // never send the token to another site
  const sent =
    token && ours ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(sent).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && token) auth.logout();
      return throwError(() => error);
    }),
  );
};

/** Signed out? Go to /login and remember where the user wanted to go. */
export const authGuard: CanActivateFn = (_route, state) =>
  inject(AuthStore).loggedIn() ||
  inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
```

```ts
// LoginPage: only a path inside this app
private safeReturnUrl(): string {
  const url = this.route.snapshot.queryParamMap.get('returnUrl') ?? '';
  return url.startsWith('/') && !url.startsWith('//') ? url : '/account';
}
```

## Key points

- **Measured in the demo** (a small app with its own router and a fresh mock server per case):

  | Measured                                                     | Result                                                                                           |
  | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
  | Signed out, open `/account`                                  | URL: `/login?returnUrl=%2Faccount`                                                               |
  | Sign in with a wrong password                                | 401 Wrong username or password · still on `/login`                                               |
  | Open `/account`, get sent to login, sign in with "angular"   | URL `/account` · "Signed in as Naruto" · `POST api/auth/login`, then `GET api/me` with the token |
  | Signed in: `api/echo` vs `https://cdn.example/api/echo`      | `api/echo`: `Bearer eyJhbG…` · cdn.example: no Authorization header                              |
  | Log out, then open `/account`                                | back to `/login?returnUrl=%2Faccount` · token null                                               |
  | A token that lives 1 s (`?ttl=1`), call `api/me` after 1.2 s | 401 Token expired · signed out by the interceptor                                                |
  | Attacker link `/login?returnUrl=//evil.example`              | after sign-in: `/account` (the unsafe value was ignored)                                         |

- **Only send the token to your own API.** An interceptor that adds the header to every request leaks it to any CDN or third-party API the app calls. Check the URL (or an [[http-context|`HttpContext`]] flag).
- **Where to keep the token:** memory (a signal) is safest but is lost on reload; `localStorage` survives a reload but any [[xss]] script can read it. The strongest answer is an [[httponly-cookie]] set by the server, plus [[xsrf]] protection.
- **401 means "signed out".** Clear the store and let the guard send the user to login. The next step (topic 30) is a [[refresh-token]]: try one refresh, then retry the request, before signing out.
- **`returnUrl` must be checked.** `//evil.example` starts with a slash but is another site. Allow paths that start with one `/` only. It matters most where the URL reaches `location.href` or a server redirect.
- **Guards are for the UI, not security.** The server must check the token on every call; a guard only decides what the user sees.
- **Return a `UrlTree` from the guard** (not `router.navigate()` inside it): the router cancels the navigation and redirects in one step.
- Answer the login with the user's name and load `/api/me` on start, so a reload can restore the session when you use cookies.

## Say it like this

"An auth service posts the credentials and keeps the token and user in signals. An interceptor adds the Bearer header to our own API only and signs out on a 401. A canActivate guard sends signed-out users to login with a returnUrl, and after sign-in I go back there only if it's a path inside the app. In the demo, the CDN request had no Authorization header, an expired token signed the user out, and an attacker link with returnUrl slash-slash evil dot example landed safely on the account page."
