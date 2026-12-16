## Definition

**`router.events`** is an [[observable|Observable]] of every step of every navigation: **`NavigationStart`**, then matching, guards, resolvers and activation, and finally one of **`NavigationEnd`**, **`NavigationCancel`**, **`NavigationError`** or **`NavigationSkipped`**. You filter it for the events you need: analytics on `NavigationEnd`, a loading bar between start and end. For a loading bar, **`router.currentNavigation()`** is now a simpler [[signal|signal]].

## Example

```ts
export class App {
  private readonly router = inject(Router);

  // A LOADING BAR: true while a navigation is running
  readonly navigating = computed(() => this.router.currentNavigation() !== null);

  constructor() {
    // ANALYTICS: one page view per finished navigation
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => analytics.pageView(event.urlAfterRedirects));
  }
}
```

## Key points

- **Measured in the demo:**

  | Link                                   | Events (in order)                                                                                                             |
  | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
  | fast                                   | NavigationStart, RoutesRecognized, GuardsCheckStart/End, ResolveStart/End, ActivationEnd ×4, **NavigationEnd** +11 ms, Scroll |
  | lazy (first time)                      | NavigationStart, **RouteConfigLoadStart**, **RouteConfigLoadEnd** +15 ms, … NavigationEnd +19 ms                              |
  | lazy (again, same URL)                 | **NavigationSkipped**, Scroll: no NavigationStart, nothing reloaded                                                           |
  | slow (resolver waits 600 ms)           | … ResolveStart +2 ms, **ResolveEnd +603 ms**, NavigationEnd +606 ms                                                           |
  | blocked (`canActivate: [() => false]`) | … GuardsCheckEnd, **NavigationCancel**: the URL didn't change                                                                 |
  | moved (guard returns a `UrlTree`)      | NavigationStart ×2, **NavigationCancel** (the redirect), then a full second navigation to `fast`                              |

- **Activation events repeat once per [[route|route]] level.** This lesson's page is 4 routes deep (app, topic, lesson, page), so ActivationEnd came 4 times.
- **Lazy loading shows up as `RouteConfigLoadStart`/`End`**, only for `loadChildren`, and only the first time.
- **Errors:** a resolver that threw "API down" gave `NavigationStart, NavigationError`, and `navigateByUrl()` rejected with that error. Handle it with `withNavigationErrorHandler()` or a `catch`.
- **Loading bar:** the demo's bar was on during the 600 ms resolver and off for fast pages, using only `currentNavigation()`.
- **Event names:** compare with `instanceof` or `event.type` (`EventType.NavigationEnd`), not class names, which minifying changes.

## Say it like this

**Q: What are router events used for?**

"router.events is an Observable of every navigation step: NavigationStart, route matching, guards, resolvers, then NavigationEnd, NavigationCancel or NavigationError. I filter it with instanceof, for example NavigationEnd for analytics page views. For a loading bar, the currentNavigation signal is simpler."
