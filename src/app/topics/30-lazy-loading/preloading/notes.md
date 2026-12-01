## Definition

**Preloading** downloads lazy [[route|routes]] **in the background after the app has started**, so the first visit to them is instant. You choose a strategy with **`withPreloading()`**: **`NoPreloading`** (the default: only download on click), **`PreloadAllModules`** (download every lazy route), or a **custom `PreloadingStrategy`** that decides route by route.

## Example

```ts
// everything, in the background
provideRouter(routes, withPreloading(PreloadAllModules));

// or only the routes you mark
@Injectable({ providedIn: 'root' })
export class PreloadMarked implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    return route.data?.['preload'] ? load() : of(null);
  }
}

provideRouter(routes, withPreloading(PreloadMarked));

// routes
{ path: 'admin', loadChildren: () => import('./admin.routes'), data: { preload: true } }
```

## Key points

- **Measured in test apps** (three lazy routes: `admin` with `data: { preload: true }`, `reports` with `loadComponent`, `settings`). Each app started on `/`:

  | Strategy                 | Downloaded before any click | After opening `/reports` |
  | ------------------------ | --------------------------- | ------------------------ |
  | default (none)           | nothing                     | reports                  |
  | `NoPreloading`           | nothing                     | reports                  |
  | `PreloadAllModules`      | admin, reports, settings    | (nothing new)            |
  | `PreloadMarked` (custom) | admin                       | admin, reports           |

- **It starts after the first navigation ends**, so it never delays the first page. Then it loads routes one after another.
- **`PreloadAllModules` loads `loadComponent` routes too**, despite its name (it dates from [[ngmodule|NgModules]]).
- **Custom strategies** decide with anything you can inject: route data, the network (`navigator.connection.saveData`), whether the user is logged in. Libraries like ngx-quicklink preload the routes whose links are visible on screen.
- **The trade-off:** preloading all of a big app downloads code many users never need, which costs data on phones. Marking the likely next pages is usually the sweet spot.
- **[[can-match|`canMatch`]] doesn't stop preloading**: a route guarded with `canMatch` is still preloaded (lesson "Lazy loading + canMatch").
- **This site uses no preloading**: each lesson's code arrives when you open it.

## Say it like this

"Preloading downloads lazy routes in the background after the app starts, so the first visit is instant. I pick a strategy with withPreloading: NoPreloading is the default, PreloadAllModules loads every lazy route, or I write a PreloadingStrategy that decides per route, for example by a preload flag in route data. In my test apps, PreloadAllModules downloaded all three routes before any click, including a loadComponent route, and my custom strategy downloaded only the marked one. It starts after the first navigation, so it never slows the first page."
