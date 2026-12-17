## Definition

**`@boundary`** is a [[template|template]] block, new in Angular 22.2, that catches errors thrown while its content renders: in a child's template, constructor or [[lifecycle-hook|lifecycle hooks]]. When one happens, Angular removes the content, shows the **`@error`** block instead, and still tells the [[error-handler|`ErrorHandler`]]. Inside `@error` you can read **`$error`** and call **`$reset()`** to try again. Several `@error` blocks can use `when` to pick a message per kind of error. One boundary per card or widget means one bug breaks one card, not the whole page.

## Example

<!-- prettier-ignore -->
```html
@boundary {
  <app-weather-card />
} @error (let error = $error; let reset = $reset) {
  <div class="callout">
    <p>The weather card failed: {{ error.message }}</p>
    <button type="button" (click)="retry(reset)">Retry</button>
  </div>
}

@boundary {
  <app-ramen-card />
} @error (when isTimeout($error)) {
  <p>The ramen card is slow today.</p>
} @error {
  <p>The ramen card is not available.</p>
}
```

## Key points

- **Measured in the demo** (a dashboard: Weather and Ramen have a boundary, News has none):

  | Measured                                                 | Result                                                                                                                 |
  | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
  | The weather card throws                                  | its fallback shows `Weather data is missing`; Ramen and News keep working                                              |
  | Retry: fix the data, then `$reset()`                     | `Weather: Sunny, 24 °C` again                                                                                          |
  | `@error (when isTimeout($error))`, then a plain `@error` | a `TimeoutError` gets "slow today", a `TypeError` gets "not available"                                                 |
  | The card is fixed, but nobody calls `$reset()`           | still the fallback: a boundary stays in error until reset                                                              |
  | News (no boundary) throws while Weather changes to Rain  | Weather shows Rain, News keeps its old text, `ErrorHandler` got the error                                              |
  | `@boundary` with no `@error` block                       | the content disappears; the handler gets the error and `Unhandled error in @boundary fell through.`                    |
  | A `(click)` handler inside a boundary throws             | no fallback: events go to `ErrorHandler` only                                                                          |
  | A child's constructor throws inside a boundary           | the fallback shows `The card could not start`                                                                          |
  | The inner `@error` block throws itself                   | the outer boundary catches it                                                                                          |
  | `ErrorHandler.onViewError(error, details)`               | called once, `handleError` 0 times; `details.boundary.type` is `Dashboard`, `details.declarationType` is `WeatherCard` |
  | `createComponent(WeatherCard, { onError })`              | `onError` got the error, `ErrorHandler` got nothing                                                                    |

- **What a boundary catches:** rendering. Template expressions, child constructors and lifecycle hooks. Not event handlers, timers or HTTP calls; those are not rendering, so they still go to `ErrorHandler`.
- **`$reset()` renders the content again.** Fix the cause first (reload the data), or it fails again.
- **Order of `@error` blocks:** conditional ones (`when`) first; the one without `when` must be last, and there can be only one.
- **`onViewError`** is an optional method on `ErrorHandler` for view errors, with details about where it happened. Without it, Angular calls `handleError`.
- `ErrorDetails` is marked developer preview in Angular 22.2: the API may still change.
- Before boundaries, the only option was a global handler plus a "something went wrong" page. Boundaries keep the rest of the page useful.
- **Whole pages: router error boundaries** (v22.3, developer preview). `provideRouter(routes, withErrorBoundaries({ defaultErrorComponent: PageError }))` turns every `<router-outlet>` into a boundary: when a routed component fails while it is created or rendered, the outlet shows the route's `errorComponent` (or the default one), which gets the error through an `error` input. Failed guards and resolvers are still navigation errors, not boundary errors.

## Say it like this

**Q: What is the @boundary block in Angular?**

"@boundary, added in Angular 22.2, catches errors while its content renders, removes that content, and shows an @error block where I can read the error and retry. I wrap each widget in its own boundary, so one bug breaks one card instead of the whole page. Errors in click handlers still go to ErrorHandler."
