## Definition

A **functional [[route-guard|guard]]** is a function that calls `inject()`, so there are two ways to test it. **Directly:** call it inside `TestBed.runInInjectionContext()` and check what it returns (`true` or a `UrlTree`). **Through the router:** provide the real [[route|routes]] with `provideRouter(ROUTES)`, create a **`RouterTestingHarness`**, call `navigateByUrl('/kitchen')` and check where you ended up and what is on the screen.

## Example

```ts
beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(ROUTES)] }));

it('sends a guest to /login', async () => {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl('/kitchen');

  expect(TestBed.inject(Router).url).toBe('/login');
  expect(harness.routeNativeElement?.textContent).toContain('Login');
});

it('lets a signed-in user in', async () => {
  TestBed.inject(Session).user.set('Sanji');
  const harness = await RouterTestingHarness.create();

  expect(await harness.navigateByUrl('/kitchen', KitchenPage)).toBeInstanceOf(KitchenPage);
});
```

## Key points

- **Measured in the demo:**

  | Measured                                                     | Result                                               |
  | ------------------------------------------------------------ | ---------------------------------------------------- |
  | A guest: `navigateByUrl('/kitchen')`                         | `router.url` `/login`, screen `"Login"`              |
  | Signed in as Sanji: `navigateByUrl('/kitchen', KitchenPage)` | a `KitchenPage`, screen `"Kitchen / Welcome, Sanji"` |
  | `authGuard` in `runInInjectionContext()`                     | guest: `UrlTree /login` · signed in: `true`          |
  | `authGuard(route, state)` called directly                    | `NG0203: The '_Session' token injection failed…`     |

- **Test through the router for confidence**, directly for speed. The harness test also checks the route config: path, guard order, redirects.
- `navigateByUrl(url, ComponentType)` fails the test if a different [[component|component]] ends up in the outlet.
- `harness.routeNativeElement` is the routed component's element; `harness.fixture` is the root fixture.
- Guards that read route data or params: pass a fake `ActivatedRouteSnapshot` when calling directly, or put the data in the test routes.
- Resolvers and `CanMatch` guards are tested the same two ways. Use the real routes file so a typo in a path is caught.
- `RouterTestingModule` is deprecated: use `provideRouter()` and `RouterTestingHarness`.

## Say it like this

"A functional guard calls inject, so I either run it inside TestBed runInInjectionContext and check that it returns true or a UrlTree, or I test it through the real router with provideRouter and RouterTestingHarness. In the demo, a guest who navigated to /kitchen ended on /login with the Login page on screen, a signed-in Sanji got the KitchenPage, and calling the guard as a plain function returned a UrlTree for /login. Calling it outside an injection context failed with NG0203."
