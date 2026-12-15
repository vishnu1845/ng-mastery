## Definition

A **[[route-guard|route guard]]** decides whether the router shows a page. It runs in the user's browser, so the user controls it: they can change the values it reads, call the API directly, or download the page's code without the router. Guards are **UX**, not security. They keep honest users away from pages that would fail. **Real protection lives on the server**: every API call checks who the user is and what they may do, and secret data never goes into frontend code.

## Example

```ts
// UX: hide the page from users who are not admins
export const adminGuard: CanActivateFn = () =>
  inject(RoleStore).role() === 'admin' || inject(Router).parseUrl('/login');

// SECURITY: the server checks on every request (Express, for example)
app.get('/api/payroll', requireRole('admin'), (req, res) => res.json(payroll));
```

## Key points

- **Measured in the demo** (a sandbox router, the guard reads `localStorage`):

  | Measured                                                    | Result                                                      |
  | ----------------------------------------------------------- | ----------------------------------------------------------- |
  | A guest navigates to `/payroll`                             | `url: /login` · `"Login / Admins only"` · page downloads: 0 |
  | `localStorage.setItem('demo_role', 'admin')` in DevTools    | `url: /payroll` · `"Payroll / Kakashi: 9,000,000 yen"`      |
  | No router: `await import('./payroll-page')`                 | downloaded, and the salary is in the code: true             |
  | The same guest with `canMatch`                              | `url: /login` · page downloads: 0                           |
  | The data: `http.get('api/users?page=1&limit=3')` as a guest | the API answered: 3 users: only the server can say no       |

- **Anything in the browser can be changed:** `localStorage`, [[signal|signals]], the decoded [[jwt|JWT]], even the guard function itself (DevTools, a proxy, a script).
- **Lazy loading is not hiding.** The guarded page's [[chunk|chunk]] is a public file. `import()` or a direct URL downloads it, with every text and API URL inside.
- [[can-match|`canMatch`]] (and `canActivate` before `loadComponent`) avoids downloading the chunk for the router, which saves bytes but protects nothing.
- **Do:** check auth on every API endpoint, return 401 or 403, filter data by user on the server, keep admin-only text in API responses, not in [[template|templates]].
- Still use guards: they give a good UX (redirect to login, no broken pages) and pair with the [[interceptor]] that handles 401 responses.

## Say it like this

"Route guards are UX, not security. They run in the browser, and the user controls the browser. In the demo, a guest was sent to the login page, but setting the role to admin in localStorage opened the payroll page. Importing the lazy chunk directly, with no router at all, downloaded the page with Kakashi's salary inside the code, and the API answered a guest with three users. So the server must check every request, and secret data must never be in frontend code."
