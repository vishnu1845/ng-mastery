## Definition

A **resolver** (`ResolveFn`) loads data **before a [[route|route]] opens**: the router waits for it, then activates the page with the data ready. You list resolvers under the route's **`resolve`** key, and the page reads each result as an **input** (with [[component-input-binding|`withComponentInputBinding()`]]) or from `route.data`. A resolver can also return a **[[redirect-command|`RedirectCommand`]]** to send the user elsewhere, for example when the item doesn't exist.

## Example

```ts
export const userResolver: ResolveFn<User> = (route) =>
  inject(HttpClient)
    .get<User>(`api/users/${route.paramMap.get('id')}`)
    .pipe(catchError(() => of(new RedirectCommand(inject(Router).parseUrl('/not-found')))));

{ path: 'users/:id', component: UserPage, resolve: { user: userResolver } }

export class UserPage {
  readonly user = input.required<User>(); // the resolve key → an input
}
```

## Key points

- **Measured in the demo** (the API takes 600 ms):

  | Link                                          | Page appeared after                          | While waiting                               |
  | --------------------------------------------- | -------------------------------------------- | ------------------------------------------- |
  | `users/2` (resolver)                          | **~600 ms**                                  | the old page stayed; the loading bar was on |
  | `live/3` (no resolver, `httpResource` inside) | **~0 ms**                                    | the new page showed "Loading user 3…"       |
  | `users/99` (missing)                          | redirected to `…/not-found` ("No such user") |                                             |

- **The trade-off:** a resolver gives the page its data from the first render (no loading states, no empty [[template|template]]), but the user waits on the **old** page with only a loading bar. Loading inside the page shows the new page at once. For slow data, prefer loading in the page; use resolvers for fast, essential data.
- **Failures, measured in test apps:**

  | The resolver                                      | Result                                           |
  | ------------------------------------------------- | ------------------------------------------------ |
  | throws `Error('API down')`                        | navigation **throws "API down"**, stays on /home |
  | returns `new RedirectCommand(…'/login')`          | redirects to /login                              |
  | **throws** `new RedirectCommand(…'/login')` (v22) | redirects to /login                              |

  An uncaught error fails the whole navigation, so always `catchError` in the resolver.

- **Resolvers run after all [[route-guard|guards]]** and, by default, again only when the [[route-param|path params]] change (next lesson).
- **Show progress** with `router.currentNavigation()`: the demo's loading bar was on during the 600 ms.

## Say it like this

"A resolver is a function that loads data before a route opens. The router waits for it, then the page gets the result, which I read as an input named like the resolve key. If the data is missing, it can redirect with a RedirectCommand. In my demo the resolved page appeared after about 600 ms while the old page stayed with a loading bar, and the page that loaded with httpResource inside appeared at once. An uncaught error fails the navigation, so I always catchError in resolvers."
