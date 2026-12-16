## Definition

A good Angular folder structure groups code **by feature**, not by type. Three kinds of folders cover most apps: **`core/`** holds the app-wide [[singleton|singletons]] that load once (the layout's [[service|services]], the HTTP setup, the theme store), **`shared/`** holds reusable, dumb pieces with no app state (buttons, [[pipe|pipes]], form helpers), and each **feature folder** holds one part of the app (its pages, [[component|components]], services and [[route|routes]]), loaded lazily with its own route. This site is built that way: `core/`, `layout/`, `shared/`, `pages/` and one folder per topic under `topics/`.

## Example

```text
src/app/
  core/          app-wide singletons: theme store, mock API, content loaders
  layout/        the shell: header, sidebar, the topic page around every lesson
  shared/        reusable UI with no app state: code viewer, form error messages
  pages/         home, search, glossary, errors, 404
  topics/
    36-change-detection/
      topic.ts     outline + titles (part of the first download)
      lessons.ts   loaders for demos and notes (downloaded on the first visit)
      how-it-works/ how-it-works-demo.ts, notes.md, real components
  app.routes.ts  one lazy route per page and per topic
```

```ts
// app.routes.ts: every feature is a lazy route; nothing is imported up front
export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home') },
  {
    path: 'orders',
    loadComponent: () => import('./orders/orders-page'),
    providers: [Cart], // one Cart for this feature, not for the whole app
  },
];
```

## Key points

- **Measured in the demo:**

  | Measured                                                            | Result                                                                                            |
  | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
  | `router.config`: this site's routes inside the shell                | 10 pages plus one route per topic (52), all lazy (`loadComponent`), 0 eager components            |
  | `TOPICS`: what the first download knows                             | 52 topics and every lesson title, but `lessons.ts` only as loader functions                       |
  | `import('../../48-i18n/lessons')` twice                             | first: new files, 4 lessons · second: no new files, the very same module object                   |
  | `ThemeStore` (`core/`, `@Service()`) here, in a child injector      | the same instance · listed again in `providers: [ThemeStore]`: a second instance                  |
  | Routes with `providers: [Cart]`: /orders, /menu, then /orders again | cart #1 · cart #2 · cart #1 again (each route keeps its own, 2 made)                              |
  | A /menu component injects `OrdersApi`, which only /orders provides  | dev: NG0201: No provider found for `_OrdersApi`. Source: Route: menu. · production: just `NG0201` |
  | `@Service()` `Kitchen`, used only by a lazy route                   | before /kitchen: 0 made · after: 1 · after leaving and coming back: still 1 (it stays in root)    |

- **Feature-based beats type-based.** A `components/`, `services/`, `models/` split puts one feature in five folders; a feature folder keeps it together, so you can find, [[lazy-loading|lazy-load]], move or delete it as one unit.
- **What goes where:**
  - `core/`: services the whole app needs once (auth, HTTP [[interceptor|interceptors]], error handler, layout state). With `@Service()` (or `providedIn: 'root'`) they are app-wide without any module.
  - `shared/`: dumb, reusable UI and helpers. No feature imports and no app state, so any feature can use them.
  - feature folders: the pages and their own components and services. A feature never imports from another feature; shared code moves to `shared/` or `core/`.
- **Route `providers`** give a feature its own instances (an [[environment-injector|environment injector]] per route), and they are only reachable from that route. A route that needs another route's service fails with NG0201: move the service to `core/` or provide it on a parent route.
- **`@Service()` services in a lazy [[chunk|chunk]] are created on first use**, and they stay alive for the rest of the visit even after you leave the route.
- **Interview angle:** "How would you structure a large app?" Feature folders with lazy routes, a small `core/`, a `shared/` with no state, and strict import rules between them (a lint rule or an Nx module boundary can enforce them).

## Say it like this

"I group code by feature, not by type. Each feature folder has its pages, components, services and routes, and it loads lazily. Core holds the app-wide singletons, like auth and the error handler, and shared holds dumb reusable UI with no state. Features don't import each other. Route providers give a feature its own instances. In the demo, every route of this site was lazy, and two routes with providers Cart each kept their own cart, number one and number two."
