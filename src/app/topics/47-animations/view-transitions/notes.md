## Definition

The **View Transitions API** is a browser feature: `document.startViewTransition(update)` takes a picture of the page, runs `update`, then animates from the old picture to the new page (a cross-fade by default). **`withViewTransitions()`** makes the Angular router wrap every navigation in one. Give an element the same **`view-transition-name`** on both pages (a small photo on the list, the big one on the details page) and the browser morphs one into the other. Browsers without the API just navigate.

## Example

```ts
// app.config.ts
provideRouter(
  routes,
  withComponentInputBinding(),
  withViewTransitions({
    skipInitialTransition: true,
    onViewTransitionCreated: ({ transition }) => {
      const window = inject(DOCUMENT).defaultView;
      if (window?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        transition.skipTransition();
      }
    },
  }),
);
```

```html
<!-- the list -->
<span class="swatch small" [style.view-transition-name]="'dish-' + dish.id"></span>
<!-- the details page: the same name, so the browser morphs it -->
<span class="swatch big" [style.view-transition-name]="'dish-' + dish().id"></span>
```

## Key points

- **Measured in the demo** (a small second app with its own router: start, go to `/dish/2`, go back):

  | Measured                                               | Result                                                                                                                                          |
  | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
  | `provideRouter(routes)`                                | `startViewTransition()` calls: 0                                                                                                                |
  | `withViewTransitions()`                                | 3 calls: the first navigation too                                                                                                               |
  | `withViewTransitions({ skipInitialTransition: true })` | 2 calls                                                                                                                                         |
  | `onViewTransitionCreated({ transition, from, to })`    | `/ → /dish/3`, then `/dish/3 → /`; `transition` is a real `ViewTransition`                                                                      |
  | The screen during one transition                       | `Menu` when it starts, `Shoyu ramen` at `updateCallbackDone`, finished after about 250 ms (the browser's default cross-fade)                    |
  | `transition.skipTransition()` in the callback          | the navigation still resolves `true`; development builds log one `AbortError` with `console.error`, production none                             |
  | A second navigation while the first transition runs    | 2 transitions, the first one skipped (`AbortError`), the screen shows the last page; one `AbortError` logged in development, none in production |
  | A browser without `document.startViewTransition`       | the navigation resolves `true`, 0 transitions                                                                                                   |

- **The router only starts the transition.** How it looks is plain CSS on the `::view-transition-old(…)` and `::view-transition-new(…)` pseudo-elements, in a global stylesheet (they belong to the document, so [[component|component]] styles can't reach them).
- **`view-transition-name` must be unique on the page** at the moment of the picture, so names like `dish-2` come from the data.
- **Skip it for reduced motion** in `onViewTransitionCreated`, as in the example. In development builds a skipped transition logs an `AbortError` to the console; it is harmless.
- **`skipInitialTransition: true`** avoids a fade when the app first loads.
- `withViewTransitions()` is still marked developer preview in Angular 22.

## Say it like this

"withViewTransitions makes the router wrap each navigation in document.startViewTransition. The browser takes a picture, Angular renders the new page, and the browser animates between them, a cross-fade by default. With the same view-transition-name on two elements, it morphs one into the other. I skip the first navigation and skip it for reduced motion. In the demo, the first navigation counted too until skipInitialTransition, the default fade took about 250 milliseconds, and a browser without the API simply navigated to the new page."
