## Definition

**Lazy loading** means the browser downloads a page's code **only when the user first opens that page**, instead of all at startup. In Angular you mark a [[route|route]] as lazy with **`loadComponent`** or **`loadChildren`** and a dynamic **`import()`**; the build then puts that code in a separate file (a **[[chunk|chunk]]**), and the router downloads it on the first navigation. The first load gets smaller and faster.

## Example

```ts
export const routes: Routes = [
  { path: '', component: HomePage }, // EAGER: in the main bundle
  { path: 'reports', loadComponent: () => import('./reports/reports-page') }, // LAZY: its own chunk
  { path: 'admin', loadChildren: () => import('./admin/admin.routes') }, // LAZY: a whole area
];
```

## Key points

- **Measured in the demo** (production build), with the browser's Resource Timing API:

  | Click                 | JS files downloaded              |
  | --------------------- | -------------------------------- |
  | Eager page            | **0**: it is in the lessons file |
  | Lazy page (first)     | **1**: `chunk-….js`, 0.4 kB      |
  | Home, then Lazy again | 0: already downloaded            |

- **This site, measured from its production build:** 614 JavaScript files, 3.49 MB in all. The first load needs only the **initial** [[bundle|bundle]]: **497 kB** (138 kB compressed). Opening this lesson directly downloaded 15 files (552 kB), including this topic's own chunks. Everything else waits until you open it.
- **Why it matters:** less JavaScript to download, parse and run before the first page works, especially on phones and slow networks. Users who never open the admin area never download it.
- **The cost:** the first visit to a lazy page waits for one small download. Preloading (lesson "Preloading strategies") hides that wait.
- **What to make lazy:** every route except the first screen, as a default. Big pages, rarely used areas (admin, settings) and heavy libraries (charts, editors) matter most.
- **Lazy without routes:** `@defer` blocks (topic 37) [[lazy-loading|lazy-load]] parts of a [[template|template]].

## Say it like this

"Lazy loading means a page's code is downloaded only when the user first opens it, not at startup. I mark routes with loadComponent or loadChildren and a dynamic import, the build puts that code in its own chunk, and the router downloads it on the first visit. In my demo the eager page downloaded nothing, the lazy page downloaded one 0.4 kB file the first time and nothing after. On this site, the initial bundle is about 500 kB out of 3.5 MB of JavaScript; the rest arrives as you navigate."
