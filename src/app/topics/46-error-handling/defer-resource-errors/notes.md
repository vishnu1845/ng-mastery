## Definition

A [[resource]] never throws when its loader fails: it switches to **status `error`**, keeps the error in **`error()`**, and `hasValue()` becomes false. Only reading **`value()`** in that state throws. So a [[template|template]] should check `error()` and `hasValue()` before it reads `value()`, and offer a retry with **`reload()`**. A [[defer-block|`@defer` block]] whose [[chunk]] fails to load (for example an old file after a new deploy) shows its **`@error`** block; without one, the block stays on its placeholder.

## Example

<!-- prettier-ignore -->
```html
@if (menu.isLoading()) {
  <p>Loading the menu…</p>
} @else if (menu.error(); as error) {
  <p>Could not load the menu: {{ error.message }}</p>
  <button type="button" (click)="menu.reload()">Try again</button>
} @else if (menu.hasValue()) {
  <p>Today: {{ menu.value() }}</p>
}

@defer (on interaction) {
  <app-reviews />
} @placeholder {
  <button type="button">Show reviews</button>
} @error {
  <p>The reviews could not load. A new version of the site may be out.</p>
  <button type="button" (click)="reload()">Reload the page</button>
}
```

## Key points

- **Measured in the demo:**

  | Measured                                               | Result                                                                                                                                                                                       |
  | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | The loader throws                                      | `status: error`, `error()`: `The kitchen is closed`, `hasValue(): false`, `ErrorHandler` got nothing                                                                                         |
  | `menu.value()` in that state                           | throws; development: `Resource is currently in an error state (see Error.cause for details): The kitchen is closed`, production: `The kitchen is closed`; `error.cause` is `error()` in both |
  | Fix the cause, then `reload()`                         | while reloading: status `reloading`, `value()` is `undefined` (no throw) · then `resolved`, `Miso ramen`                                                                                     |
  | `menu.set('Shoyu ramen')` in the error state           | status `local`, `error()` is `undefined`                                                                                                                                                     |
  | `httpResource(() => 'api/products/2?fail=404')`        | status `error`, `error()` is an `HttpErrorResponse` with status 404                                                                                                                          |
  | `{{ menu.value() }}` in a template, no guard           | the `ErrorHandler` got that error, so the template fails like any broken expression                                                                                                          |
  | The same template inside `@boundary … @error`          | the fallback shows `The menu is not available right now.`                                                                                                                                    |
  | The guarded template above                             | `Could not load the menu: The kitchen is closed`, `ErrorHandler` got nothing                                                                                                                 |
  | `@defer` whose chunk fails, with `@error` (production) | the `@error` block shows, `ErrorHandler` got nothing                                                                                                                                         |
  | The same chunk, no `@error` block (production)         | stays on its `@placeholder` for good, `ErrorHandler` got NG0750                                                                                                                              |

- **Read `value()` only after `hasValue()`.** `hasValue()` is also a type guard: inside the branch, `value()` is not `undefined`.
- **`error()` keeps the original error.** For `httpResource` it is the [[http-error-response|`HttpErrorResponse`]], so you can show a different message for 404 and 500.
- **`reload()` reuses the same params.** If the params change (a [[signal|signal]] they read changes), the resource loads again by itself.
- **A failed chunk is usually a deploy problem:** the page still asks for an old file. The kind fix is to offer a page reload, which fetches the new version. On `ng serve` with [[hmr|HMR]], `@defer` content is part of the page, so this cannot be shown there.
- **Always give `@defer` an `@error` block.** Without one, a failed download leaves the placeholder on screen for good, and the only trace is NG0750 in the `ErrorHandler`.
- `@defer`'s `@error` only covers loading the chunk. An error while the loaded [[component|component]] renders is a normal rendering error: use [[boundary-block|`@boundary`]] for that.

## Say it like this

"A resource never throws when its loader fails. Its status becomes error, error() holds the reason, and hasValue() turns false. Only reading value() in that state throws, so my template checks error() and hasValue() first and offers a retry with reload(). For @defer, an @error block covers a chunk that fails to load, which usually means an old file after a deploy, so I offer a page reload. In the demo, an unguarded value() read reached ErrorHandler, while the guarded template simply showed the error message."
