## Definition

**`runGuardsAndResolvers`** decides when a [[route|route]]'s **[[route-guard|guards]] and [[resolver|resolvers]] run again** while the route **stays open** (the same [[component|component]] is reused, only the URL changes). The default, **`'paramsChange'`**, re-runs them when path or matrix params change, **not** [[query-param|query params]]. Other values add query params, fragments, or let your own function decide.

## Example

```ts
{
  path: 'users/:id',
  component: UserPage,
  resolve: { user: userResolver },
  // re-run the resolver when ?tab= changes too
  runGuardsAndResolvers: 'paramsOrQueryParamsChange',
}

// or decide yourself
runGuardsAndResolvers: (from, to) => from.queryParamMap.get('tab') !== to.queryParamMap.get('tab'),
```

## Key points

- **Measured in test apps** (✓ = the resolver ran), visiting in order:

  | Policy                         | `/users/1` | `?tab=posts` | `/users/2` | `;mode=edit` (matrix) | `#top` (fragment) | Runs |
  | ------------------------------ | ---------- | ------------ | ---------- | --------------------- | ----------------- | ---- |
  | default (`'paramsChange'`)     | ✓          | ·            | ✓          | ✓                     | ·                 | 3    |
  | `'pathParamsChange'`           | ✓          | ·            | ✓          | ·                     | ·                 | 2    |
  | `'paramsOrQueryParamsChange'`  | ✓          | ✓            | ✓          | ✓                     | ·                 | 4    |
  | `'always'`                     | ✓          | ✓            | ✓          | ✓                     | ✓                 | 5    |
  | a function (did `tab` change?) | ✓          | ✓            | ✓          | ·                     | ·                 | 3    |

- **The common bug:** a resolver that reads a query param (`?page=2`) doesn't run again when only the query changes, so the page keeps old data. Use `'paramsOrQueryParamsChange'` for those routes.
- **`'always'` runs even for a fragment change**, so it also re-runs auth guards on every click: only for checks that must always be fresh.
- **It also applies to guards** (`canActivate`, `canActivateChild`) on that route.
- **Going to a different route always runs them**; this setting only matters while the same route stays open.

## Say it like this

"runGuardsAndResolvers decides when a route's guards and resolvers run again while the route stays open. The default, paramsChange, re-runs them for path or matrix param changes but not query params. In my test app, the default skipped ?tab=posts and the fragment, paramsOrQueryParamsChange added the query change, always ran on all five URLs including a fragment change, and a custom function ran only when tab changed. The common bug is a resolver that reads a query param and keeps old data, so I set paramsOrQueryParamsChange there."
